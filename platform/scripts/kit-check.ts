/**
 * Run the framework-helper self-check (scripts/kit-check/kit.spec.ts) against the Ops app through
 * the normal runner, on its own slot and port.   node scripts/kit-check.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { startAppServer } from '../server/app-server.ts';
import type { Exercise } from '../server/catalog.ts';
import { DATA, ROOT } from '../server/paths.ts';
import { runExercise } from '../server/runner.ts';

const spec = fs.readFileSync(path.join(ROOT, 'scripts', 'kit-check', 'kit.spec.ts'), 'utf-8');
const exercise: Exercise = {
  id: 'C0-00', module: 'C0', kind: 'I', title: 'kit check', summary: '', commands: [], file: 'exercise.spec.ts',
  scenario: { entry: 'ops', enrichDelayMs: 2000, passMs: 1000, actionDelayMs: 800 }, timeoutMs: 180_000,
  dir: '', lesson: '', starter: spec, solution: spec,
};
const server = await startAppServer();
const result = await runExercise(exercise, spec, { outputDir: path.join(DATA, 'kit-check') });
server.close();
for (const t of result.tests) console.log(`${t.status === 'passed' ? '✔' : '✘'} ${t.title} (${t.durationMs} ms)${t.error ? `\n   ${t.error.explanation.label}: ${t.error.message.split('\n').slice(0, 4).join(' | ')}${t.error.line ? ` (line ${t.error.line})` : ''}` : ''}`);
for (const c of result.compile) console.log(`TS L${c.line}: ${c.code} ${c.message}`);
for (const l of result.loadErrors) console.log(`load: ${l.message.slice(0, 500)}`);
console.log(result.passed ? 'KIT OK' : 'KIT FAIL');
process.exit(result.passed ? 0 : 1);
