import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { backendState, setScenario, takeEvents, type AppEvent } from './app-server.ts';
import type { Check, Exercise, Rule } from './catalog.ts';
import { explainRuntime, explainTypeScript, missingAwaitWarnings, stripAnsi, type Explanation } from './explain.ts';
import { APP_URL, KIT, ROOT, RUN_DIR, RUN_SLOT } from './paths.ts';

export type StepResult = { title: string; status: 'passed' | 'failed' | 'skipped'; durationMs: number; error?: string; steps: StepResult[] };

export type TestResult = {
  title: string;
  file: string;
  hidden: boolean;
  status: string;
  durationMs: number;
  steps: StepResult[];
  error?: { message: string; line?: number; column?: number; snippet?: string; explanation: Explanation };
  attachments: { name: string; file: string; contentType: string }[];
  stdout: string;
};

export type CheckResult = { ok: boolean; vi: string; detail?: string };

export type RunResult = {
  runId: string;
  exerciseId: string;
  passed: boolean;
  phase: 'rules' | 'compile' | 'load' | 'run' | 'done';
  durationMs: number;
  rules: CheckResult[];
  warnings: { line: number; vi: string }[];
  compile: { line: number; column: number; code: string; message: string; explanation: Explanation }[];
  loadErrors: { message: string; line?: number; explanation: Explanation }[];
  tests: TestResult[];
  checks: CheckResult[];
  log: string;
  outputDir: string;
};

const NODE = process.execPath;
const TSC = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
const PLAYWRIGHT = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');

let queue: Promise<unknown> = Promise.resolve();
let pending = 0;

/** True while a run is queued or in progress (a preview must not reset the app under it). */
export const isBusy = (): boolean => pending > 0;

/** Runs are strictly one at a time: one practice browser, one current scenario. */
export function runExercise(exercise: Exercise, code: string, options: { outputDir: string; headed?: boolean }): Promise<RunResult> {
  pending += 1;
  const next = queue.then(() => execute(exercise, code, options)).finally(() => { pending -= 1; });
  queue = next.catch(() => undefined);
  return next;
}

/** Remove comments so a rule cannot be satisfied (or broken) by a comment. Strings are kept. */
function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

function checkRules(exercise: Exercise, code: string): CheckResult[] {
  const source = stripComments(code);
  const results: CheckResult[] = [];
  const test = (rule: Rule) => new RegExp(rule.pattern, rule.flags ?? '').test(source);
  for (const rule of exercise.rules?.require ?? []) results.push({ ok: test(rule), vi: rule.vi });
  for (const rule of exercise.rules?.forbid ?? []) results.push({ ok: !test(rule), vi: rule.vi });
  if (/__check/.test(source)) results.push({ ok: false, vi: 'Spec không được gọi API kiểm tra ẩn (`/__check`).' });
  return results;
}

function exec(args: string[], env: NodeJS.ProcessEnv, timeoutMs: number): Promise<{ code: number | null; output: string; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(NODE, args, { cwd: KIT, env: { ...process.env, ...env, FORCE_COLOR: '0' }, windowsHide: true });
    let output = '';
    let timedOut = false;
    child.stdout.on('data', (d) => (output += d));
    child.stderr.on('data', (d) => (output += d));
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, output, timedOut }); });
  });
}

function prepareRunDir(exercise: Exercise, code: string): void {
  fs.rmSync(RUN_DIR, { recursive: true, force: true });
  fs.mkdirSync(RUN_DIR, { recursive: true });
  fs.writeFileSync(path.join(RUN_DIR, exercise.file), code);
  // A tsconfig per slot: Playwright and tsc both use the one nearest the spec, so `@work` points at
  // this slot's own `work.ts` and two slots never see each other's files.
  fs.writeFileSync(path.join(RUN_DIR, 'tsconfig.json'), JSON.stringify({
    extends: '../../tsconfig.json',
    compilerOptions: { paths: { '@fixtures': ['../../kit/fixtures.ts'], '@utils/*': ['../../kit/utils/*'], '@env': ['../../kit/env.ts'], '@work': ['./work.ts'] } },
    include: ['./**/*.ts', '../../kit/**/*.ts'],
  }, null, 2));
  if (exercise.visibleSpec) fs.writeFileSync(path.join(RUN_DIR, 'visible.spec.ts'), exercise.visibleSpec);
  if (exercise.hiddenSpec) fs.writeFileSync(path.join(RUN_DIR, 'hidden.spec.ts'), exercise.hiddenSpec);
}

async function typeCheck(exercise: Exercise): Promise<RunResult['compile']> {
  const { output } = await exec([TSC, '--noEmit', '--pretty', 'false', '-p', path.join(RUN_DIR, 'tsconfig.json')], {}, 60_000);
  const out: RunResult['compile'] = [];
  for (const line of output.split(/\r?\n/)) {
    const match = /^(.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line.trim());
    if (!match) continue;
    const file = match[1].replace(/\\/g, '/');
    // Only the learner's own file is theirs to fix; the visible/hidden specs are the platform's.
    if (!file.endsWith(`runs/${RUN_SLOT}/${exercise.file}`)) continue;
    out.push({ line: Number(match[2]), column: Number(match[3]), code: match[4], message: match[5], explanation: explainTypeScript(match[4], match[5]) });
  }
  return out;
}

type JsonStep = { title: string; duration: number; error?: { message?: string }; steps?: JsonStep[] };
type JsonResult = {
  status: string;
  duration: number;
  error?: { message?: string; location?: { file: string; line: number; column: number }; snippet?: string };
  errors?: { message?: string; location?: { file: string; line: number; column: number } }[];
  steps?: JsonStep[];
  attachments?: { name: string; path?: string; contentType: string }[];
  stdout?: { text?: string }[];
};
type JsonSpec = { title: string; file: string; tests: { results: JsonResult[]; status: string }[] };
type JsonSuite = { title: string; file: string; specs?: JsonSpec[]; suites?: JsonSuite[] };

function toSteps(steps: JsonStep[] = []): StepResult[] {
  // Playwright's own hooks/fixtures appear as steps too; keep only what the spec named.
  return steps
    .filter((s) => !/^(Before Hooks|After Hooks|Worker Cleanup|fixture: |attach )/.test(s.title))
    .map((s) => ({
      title: s.title,
      status: s.error ? 'failed' : 'passed',
      durationMs: s.duration,
      error: s.error?.message ? stripAnsi(s.error.message).split('\n')[0] : undefined,
      steps: toSteps(s.steps),
    }));
}

function collect(suite: JsonSuite, titlePath: string[], out: TestResult[], outputDir: string): void {
  for (const spec of suite.specs ?? []) {
    const result = spec.tests[0]?.results.at(-1);
    const file = spec.file.replace(/\\/g, '/').split('/').pop() ?? spec.file;
    const title = [...titlePath, spec.title].filter(Boolean).join(' › ');
    if (!result) {
      out.push({ title, file, hidden: file === 'hidden.spec.ts', status: 'skipped', durationMs: 0, steps: [], attachments: [], stdout: '' });
      continue;
    }
    const raw = result.error?.message ?? result.errors?.[0]?.message;
    const location = result.error?.location ?? result.errors?.[0]?.location;
    out.push({
      title,
      file,
      hidden: file === 'hidden.spec.ts',
      status: result.status,
      durationMs: result.duration,
      steps: toSteps(result.steps),
      error: raw
        ? {
            message: stripAnsi(raw),
            line: location && location.file.replace(/\\/g, '/').endsWith(file) ? location.line : undefined,
            column: location?.column,
            snippet: result.error?.snippet ? stripAnsi(result.error.snippet) : undefined,
            explanation: explainRuntime(raw),
          }
        : undefined,
      attachments: (result.attachments ?? [])
        .filter((a) => a.path)
        .map((a) => ({ name: a.name, contentType: a.contentType, file: path.relative(outputDir, a.path!).replace(/\\/g, '/') })),
      stdout: (result.stdout ?? []).map((s) => s.text ?? '').join(''),
    });
  }
  for (const child of suite.suites ?? []) {
    const isFile = child.title.endsWith('.ts');
    collect(child, isFile ? titlePath : [...titlePath, child.title], out, outputDir);
  }
}

/** Does `data` contain everything `match` asks for? Arrays must hold the same items, in any order. */
function matches(data: unknown, match: unknown): boolean {
  if (Array.isArray(match)) {
    if (!Array.isArray(data) || data.length !== match.length) return false;
    const rest = [...data];
    return match.every((m) => {
      const i = rest.findIndex((d) => matches(d, m));
      if (i < 0) return false;
      rest.splice(i, 1);
      return true;
    });
  }
  if (match && typeof match === 'object') {
    if (!data || typeof data !== 'object') return false;
    return Object.entries(match).every(([k, v]) => matches((data as Record<string, unknown>)[k], v));
  }
  return data === match;
}

function runChecks(checks: Check[], events: AppEvent[], tests: TestResult[], state: Record<string, unknown>, outputDir: string): CheckResult[] {
  const visible = tests.filter((t) => !t.hidden);
  return checks.map((check): CheckResult => {
    switch (check.type) {
      case 'event': {
        const count = events.filter((e) => e.name === check.name && (!check.match || matches(e.data, check.match))).length;
        const ok = count >= (check.min ?? 1) && (check.max === undefined || count <= check.max);
        return { ok, vi: check.vi, detail: `ghi nhận ${count} lần` };
      }
      case 'lastEvent': {
        const last = events.filter((e) => e.name === check.name).at(-1);
        return { ok: !!last && matches(last.data, check.match), vi: check.vi, detail: last ? JSON.stringify(last.data) : 'không có' };
      }
      case 'testsRan': {
        const ran = visible.filter((t) => t.status !== 'skipped');
        const titlesOk = !check.titles || check.titles.every((title) => ran.some((t) => t.title.endsWith(title)));
        return { ok: ran.length === check.count && titlesOk, vi: check.vi, detail: `đã chạy ${ran.length} test: ${ran.map((t) => t.title).join(' | ')}` };
      }
      case 'attachment': {
        const re = new RegExp(check.pattern);
        const found = visible.some((t) => t.attachments.some((a) => re.test(a.name) || re.test(a.file)));
        return { ok: found, vi: check.vi };
      }
      case 'state': {
        // Server-side backend state after the run, addressed by a dotted path, e.g. `widgets.sales-order-items.filter`.
        const value = check.path.split('.').reduce<unknown>((v, k) => (v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), state);
        return { ok: matches(value, check.match), vi: check.vi, detail: JSON.stringify(value)?.slice(0, 300) ?? 'không có' };
      }
      case 'outputFile': {
        const file = path.join(outputDir, check.file);
        if (!fs.existsSync(file)) return { ok: false, vi: check.vi, detail: `không có file ${check.file}` };
        const text = fs.readFileSync(file, 'utf-8');
        if (check.pattern && !new RegExp(check.pattern).test(text)) return { ok: false, vi: check.vi, detail: text.slice(0, 300) };
        if (check.json !== undefined) {
          let parsed: unknown;
          try { parsed = JSON.parse(text); } catch { return { ok: false, vi: check.vi, detail: 'file không phải JSON hợp lệ' }; }
          return { ok: matches(parsed, check.json), vi: check.vi, detail: text.slice(0, 300) };
        }
        return { ok: true, vi: check.vi };
      }
      case 'stdout': {
        const re = new RegExp(check.pattern);
        return { ok: visible.some((t) => re.test(t.stdout)), vi: check.vi };
      }
    }
  });
}

async function execute(exercise: Exercise, code: string, options: { outputDir: string; headed?: boolean }): Promise<RunResult> {
  const started = Date.now();
  const runId = path.basename(options.outputDir);
  const result: RunResult = {
    runId, exerciseId: exercise.id, passed: false, phase: 'rules', durationMs: 0, rules: [], warnings: [],
    compile: [], loadErrors: [], tests: [], checks: [], log: '', outputDir: options.outputDir,
  };
  const finish = (phase: RunResult['phase']): RunResult => {
    result.phase = phase;
    result.durationMs = Date.now() - started;
    fs.mkdirSync(options.outputDir, { recursive: true });
    fs.writeFileSync(path.join(options.outputDir, 'result.json'), JSON.stringify(result, null, 2));
    return result;
  };

  result.rules = checkRules(exercise, code);
  result.warnings = missingAwaitWarnings(code);
  prepareRunDir(exercise, code);

  result.compile = await typeCheck(exercise);
  if (result.compile.length) return finish('compile');

  fs.rmSync(options.outputDir, { recursive: true, force: true });
  fs.mkdirSync(options.outputDir, { recursive: true });
  await setScenario(exercise.scenario ?? {}, true);
  const args = [PLAYWRIGHT, 'test', '--config', 'playwright.config.ts'];
  if (exercise.grep) args.push('--grep', exercise.grep);
  // A reporter exercise plugs the learner's reporter in beside the platform's own list + json ones.
  if (exercise.file === 'reporter.ts') args.push('--reporter', `list,json,${path.join(RUN_DIR, 'reporter.ts')}`);
  const run = await exec(args, {
    RUN_DIR,
    RUN_OUTPUT: options.outputDir,
    APP_URL,
    RUN_USE: JSON.stringify(exercise.use ?? {}),
    RUN_TIMEOUT: String(exercise.timeoutMs ?? 30_000),
    RUN_HEADED: options.headed ? '1' : '0',
    RUN_SLOWMO: options.headed ? '250' : '',
    PLAYWRIGHT_JSON_OUTPUT_NAME: path.join(options.outputDir, 'report.json'),
  }, Math.max(90_000, (exercise.timeoutMs ?? 30_000) * 4));
  // Give the app's last `keepalive` events a moment to land before reading them.
  await new Promise((r) => setTimeout(r, 300));
  const events = takeEvents();
  result.log = stripAnsi(run.output).slice(-20_000);
  if (run.timedOut) result.log += '\n[runner] the run was stopped: it took far longer than this exercise allows.';

  const reportFile = path.join(options.outputDir, 'report.json');
  if (!fs.existsSync(reportFile)) {
    result.loadErrors.push({ message: result.log.slice(-3000), explanation: explainRuntime(result.log) });
    return finish('load');
  }
  const report = JSON.parse(fs.readFileSync(reportFile, 'utf-8')) as { suites: JsonSuite[]; errors?: { message?: string; location?: { line: number } }[] };
  for (const error of report.errors ?? []) {
    const message = stripAnsi(error.message ?? '');
    result.loadErrors.push({ message, line: error.location?.line, explanation: explainRuntime(message) });
  }
  for (const suite of report.suites ?? []) collect(suite, [], result.tests, options.outputDir);
  result.checks = runChecks(exercise.checks ?? [], events, result.tests, backendState(), options.outputDir);

  const visible = result.tests.filter((t) => !t.hidden);
  const testsOk = visible.length > 0 && (!!exercise.ignoreTestOutcome || result.tests.every((t) => t.status === 'passed' || (t.status === 'skipped' && !t.hidden && !!exercise.grep)));
  result.passed = !result.loadErrors.length && testsOk && result.rules.every((r) => r.ok) && result.checks.every((c) => c.ok);
  if (!visible.length && !result.loadErrors.length) {
    result.loadErrors.push({ message: 'No tests found', explanation: { category: 'no-tests', label: 'Không có test nào chạy', vi: 'File không có test nào (hoặc bộ lọc tag đã loại hết).', hint: 'Mỗi bài cần ít nhất một `test(...)`.' } });
  }
  return finish(result.loadErrors.length ? 'load' : 'done');
}
