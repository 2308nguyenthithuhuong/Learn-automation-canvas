/**
 * Validate the learning environment: for every exercise (or the ids given), the reference solution
 * must PASS and the starter must FAIL — otherwise the exercise teaches nothing or cannot be solved.
 * Quiz answers must point at an existing option.
 *
 *   node scripts/validate.ts            all exercises
 *   node scripts/validate.ts C2 B3-05   a module and/or single exercises
 */
import fs from 'node:fs';
import path from 'node:path';
import { startAppServer } from '../server/app-server.ts';
import { catalog, type Exercise } from '../server/catalog.ts';
import { DATA } from '../server/paths.ts';
import { runExercise, type RunResult } from '../server/runner.ts';

const filters = process.argv.slice(2);
const wanted = (e: Exercise) => !filters.length || filters.some((f) => e.id === f || e.module === f);

function why(result: RunResult): string {
  if (result.compile.length) return `compile: ${result.compile.map((c) => `L${c.line} ${c.code} ${c.message}`).join('; ')}`;
  if (result.loadErrors.length) return `load: ${result.loadErrors[0].message.split('\n').slice(0, 3).join(' ')}`;
  const parts: string[] = [];
  for (const t of result.tests.filter((t) => t.status !== 'passed')) parts.push(`${t.hidden ? '[hidden] ' : ''}${t.title}: ${t.error?.explanation.label ?? t.status} — ${(t.error?.message ?? '').split('\n')[0]}`);
  for (const r of result.rules.filter((r) => !r.ok)) parts.push(`rule: ${r.vi}`);
  for (const c of result.checks.filter((c) => !c.ok)) parts.push(`check: ${c.vi} (${c.detail ?? ''})`);
  return parts.join(' | ') || 'passed';
}

const server = await startAppServer();
const rows: string[] = [];
let problems = 0;
const exercises = [...catalog().exercises.values()].filter(wanted).sort((a, b) => a.id.localeCompare(b.id));

for (const exercise of exercises) {
  for (const answer of exercise.quiz ?? []) {
    if (answer.answer < 0 || answer.answer >= answer.options.length) { problems += 1; rows.push(`✘ ${exercise.id} quiz answer out of range: ${answer.q}`); }
  }
  if (exercise.kind === 'Q' && !exercise.solution) { rows.push(`✔ ${exercise.id} (quiz only)`); continue; }

  const out = (variant: string) => path.join(DATA, 'validate', exercise.id, variant);
  const solution = await runExercise(exercise, exercise.solution, { outputDir: out('solution') });
  const repeats = (exercise.consecutive ?? 1) > 1 ? [solution, await runExercise(exercise, exercise.solution, { outputDir: out('solution-2') })] : [solution];
  const starter = await runExercise(exercise, exercise.starter, { outputDir: out('starter') });
  // A starter that is already complete (a "run this and read the report" exercise) may pass.
  const starterMayPass = /\/\/ @starter-passes/.test(exercise.starter);

  const solutionOk = repeats.every((r) => r.passed);
  const starterOk = starterMayPass || !starter.passed;
  if (!solutionOk || !starterOk) problems += 1;
  rows.push(
    `${solutionOk && starterOk ? '✔' : '✘'} ${exercise.id}  solution: ${solutionOk ? 'pass' : 'FAIL → ' + why(repeats.find((r) => !r.passed)!)}` +
      `  |  starter: ${starter.passed ? (starterMayPass ? 'pass (allowed)' : 'PASSES — exercise is trivial') : 'fails (' + why(starter).slice(0, 160) + ')'}`,
  );
  console.log(rows.at(-1));
}

server.close();
fs.mkdirSync(path.join(DATA, 'validate'), { recursive: true });
fs.writeFileSync(path.join(DATA, 'validate', 'summary.txt'), rows.join('\n') + '\n');
console.log(`\n${exercises.length} exercise(s), ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
