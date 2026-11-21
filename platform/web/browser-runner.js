// Runs a category-A exercise (plain TypeScript, no browser automation) INSIDE the page, for the
// static demo: the TypeScript compiler (bundled, loaded on first use) transpiles the learner's
// work.ts and the exercise's specs, a small `test` / `expect` lookalike runs them, and the result
// comes back in the same shape the practice server returns, so the same panel renders it.
// Not a replacement for the real runner: there is no type-check here and Playwright-only APIs are absent.

let tsReady;
function loadTypeScript() {
  tsReady ??= new Promise((resolve, reject) => {
    if (window.ts) return resolve(window.ts);
    const script = document.createElement('script');
    script.src = '/vendor/typescript.js';
    script.onload = () => resolve(window.ts);
    script.onerror = () => reject(new Error('Không tải được TypeScript compiler (/vendor/typescript.js).'));
    document.head.append(script);
  });
  return tsReady;
}

const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

// ---------- the test / expect lookalike (becomes a module) ----------
const SHIM = String.raw`
const registry = globalThis.__lacRegistry;
const titles = [];
function addTest(name, fn) { registry.tests.push({ title: [...titles, name].join(' › '), fn }); }
export function test(name, a, b) { addTest(name, typeof a === 'function' ? a : b); }
test.describe = (name, a, b) => { titles.push(name); (typeof a === 'function' ? a : b)(); titles.pop(); };
test.describe.serial = test.describe; test.describe.configure = () => {};
test.step = async (name, fn) => fn();
test.skip = (...args) => { if (typeof args[0] === 'string') return; };
test.only = test; test.fixme = () => {};
test.use = () => {}; test.setTimeout = () => {}; test.slow = () => {};
for (const hook of ['beforeAll', 'beforeEach', 'afterEach', 'afterAll']) test[hook] = (fn) => registry.hooks[hook].push(fn);
test.info = () => ({ title: '', annotations: [], attachments: [], setTimeout() {}, outputPath: (n) => n });

const show = (v) => { try { return typeof v === 'string' ? JSON.stringify(v) : typeof v === 'function' ? '[Function]' : JSON.stringify(v, (k, x) => (typeof x === 'bigint' ? String(x) : x)) ?? String(v); } catch { return String(v); } };
function equal(a, b, strict) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && equal(v, b.get(k), strict));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
  const ka = Object.keys(a).filter((k) => strict || a[k] !== undefined), kb = Object.keys(b).filter((k) => strict || b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => equal(a[k], b[k], strict));
}
const partial = (a, b) => (typeof b !== 'object' || !b ? equal(a, b) : !!a && typeof a === 'object' && Object.keys(b).every((k) => partial(a[k], b[k])));
class AssertionError extends Error {}
function check(pass, negate, name, expected, received, message) {
  if (pass !== negate) return;
  throw new AssertionError((message ? 'Error: ' + message + '\n\n' : '') + 'expect(received).' + (negate ? 'not.' : '') + name + '(expected)\n\nExpected: ' + (negate ? 'not ' : '') + show(expected) + '\nReceived: ' + show(received));
}
function matchers(received, negate, message) {
  const m = {
    toBe: (e) => check(Object.is(received, e), negate, 'toBe', e, received, message),
    toEqual: (e) => check(equal(received, e, false), negate, 'toEqual', e, received, message),
    toStrictEqual: (e) => check(equal(received, e, true), negate, 'toStrictEqual', e, received, message),
    toMatchObject: (e) => check(partial(received, e), negate, 'toMatchObject', e, received, message),
    toContain: (e) => check(received != null && (typeof received === 'string' ? received.includes(e) : [...received].includes(e)), negate, 'toContain', e, received, message),
    toContainEqual: (e) => check([...received].some((x) => equal(x, e)), negate, 'toContainEqual', e, received, message),
    toMatch: (e) => check(typeof e === 'string' ? String(received).includes(e) : e.test(String(received)), negate, 'toMatch', String(e), received, message),
    toBeDefined: () => check(received !== undefined, negate, 'toBeDefined', 'defined', received, message),
    toBeUndefined: () => check(received === undefined, negate, 'toBeUndefined', undefined, received, message),
    toBeNull: () => check(received === null, negate, 'toBeNull', null, received, message),
    toBeTruthy: () => check(!!received, negate, 'toBeTruthy', 'truthy', received, message),
    toBeFalsy: () => check(!received, negate, 'toBeFalsy', 'falsy', received, message),
    toBeNaN: () => check(Number.isNaN(received), negate, 'toBeNaN', NaN, received, message),
    toBeGreaterThan: (e) => check(received > e, negate, 'toBeGreaterThan', '> ' + e, received, message),
    toBeGreaterThanOrEqual: (e) => check(received >= e, negate, 'toBeGreaterThanOrEqual', '>= ' + e, received, message),
    toBeLessThan: (e) => check(received < e, negate, 'toBeLessThan', '< ' + e, received, message),
    toBeLessThanOrEqual: (e) => check(received <= e, negate, 'toBeLessThanOrEqual', '<= ' + e, received, message),
    toBeCloseTo: (e, d = 2) => check(Math.abs(received - e) < 10 ** -d / 2, negate, 'toBeCloseTo', e, received, message),
    toHaveLength: (e) => check(received?.length === e, negate, 'toHaveLength', e, received?.length, message),
    toHaveProperty: (p, v) => { const val = String(p).split('.').reduce((o, k) => (o == null ? undefined : o[k]), received); check(v === undefined ? val !== undefined : equal(val, v), negate, 'toHaveProperty', p, received, message); },
    toBeInstanceOf: (c) => check(received instanceof c, negate, 'toBeInstanceOf', c?.name, received?.constructor?.name, message),
    toThrow: (e) => {
      let error; try { received(); } catch (x) { error = x; }
      const ok = !!error && (e === undefined || (typeof e === 'string' ? String(error?.message).includes(e) : e instanceof RegExp ? e.test(String(error?.message)) : error instanceof e));
      check(ok, negate, 'toThrow', e === undefined ? 'a thrown error' : String(e), error ? String(error.message) : 'function did not throw', message);
    },
  };
  return m;
}
function asyncMatchers(promise, mode, negate, message) {
  const out = {};
  for (const name of Object.keys(matchers(undefined, false))) {
    out[name] = async (...args) => {
      let value, error, threw = false;
      try { value = await promise; } catch (x) { error = x; threw = true; }
      if (mode === 'rejects' && !threw) throw new AssertionError('expect(received).rejects.' + name + '()\n\nReceived promise resolved instead of rejected\nResolved to value: ' + show(value));
      if (mode === 'resolves' && threw) throw new AssertionError('expect(received).resolves.' + name + '()\n\nReceived promise rejected instead of resolved\nRejected to value: ' + show(error?.message ?? error));
      const subject = mode === 'rejects' ? (name === 'toThrow' ? () => { throw error; } : error) : value;
      return matchers(subject, negate, message)[name](...args);
    };
  }
  return out;
}
export function expect(received, message) {
  const base = matchers(received, false, message);
  base.not = matchers(received, true, message);
  base.rejects = asyncMatchers(received, 'rejects', false, message);
  base.rejects.not = asyncMatchers(received, 'rejects', true, message);
  base.resolves = asyncMatchers(received, 'resolves', false, message);
  base.resolves.not = asyncMatchers(received, 'resolves', true, message);
  return base;
}
expect.soft = expect;
expect.poll = (fn, opts = {}) => {
  const run = (name, negate) => async (...args) => {
    const deadline = Date.now() + (opts.timeout ?? 5000); let last;
    for (;;) {
      try { return matchers(await fn(), negate, opts.message)[name](...args); } catch (e) { last = e; }
      if (Date.now() > deadline) throw last;
      await new Promise((r) => setTimeout(r, 100));
    }
  };
  const out = {}; const not = {};
  for (const name of Object.keys(matchers(undefined, false))) { out[name] = run(name, false); not[name] = run(name, true); }
  out.not = not; return out;
};
export default { test, expect };
`;

// ---------- module graph ----------
const blobUrl = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));

function transpile(ts, source, fileName) {
  const out = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, verbatimModuleSyntax: false, isolatedModules: true },
  });
  const diagnostics = (out.diagnostics ?? []).map((d) => {
    const pos = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
    return { line: pos.line + 1, column: pos.character + 1, code: `TS${d.code}`, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') };
  });
  return { js: out.outputText, diagnostics };
}

/** Replace import specifiers with blob URLs; returns null for an import the browser cannot provide. */
function relink(js, map) {
  let missing = null;
  const swap = (spec) => {
    for (const [test, url] of map) if (test(spec)) return url;
    missing ??= spec;
    return spec;
  };
  const code = js
    .replace(/(\bfrom\s*)(['"])([^'"]+)\2/g, (_, k, q, spec) => `${k}${q}${swap(spec)}${q}`)
    .replace(/(\bimport\s*)(['"])([^'"]+)\2/g, (_, k, q, spec) => `${k}${q}${swap(spec)}${q}`)
    .replace(/(\bimport\(\s*)(['"])([^'"]+)\2/g, (_, k, q, spec) => `${k}${q}${swap(spec)}${q}`);
  return { code, missing };
}

const EXPLAIN = {
  assertion: { category: 'assertion', label: 'Kết quả không như mong đợi', vi: 'Giá trị kiểm tra không khớp với mong đợi.', hint: 'So sánh dòng "Expected" và "Received" trong thông báo gốc.' },
  runtime: { category: 'runtime', label: 'Lỗi JavaScript lúc chạy', vi: 'Code gọi một thứ không tồn tại hoặc đọc thuộc tính của undefined.', hint: 'Đọc tên trong thông báo lỗi.' },
  thrown: { category: 'thrown', label: 'Lỗi do code ném ra', vi: 'Code đã chủ động throw new Error(...).', hint: 'Thông điệp lỗi chính là lý do.' },
  timeout: { category: 'timeout', label: 'Hết thời gian', vi: 'Test chạy quá 30 giây mà chưa xong (thường do một Promise không bao giờ kết thúc).', hint: 'Kiểm tra mọi Promise đều resolve/reject.' },
  compile: { category: 'compile', label: 'Lỗi cú pháp', vi: 'Code chưa đúng cú pháp nên không chạy được.', hint: 'Sửa lỗi ở dòng được báo.' },
  unsupported: { category: 'unsupported', label: 'Chỉ chạy được ở bản local', vi: 'Bộ test này cần Node.js (đọc file, gọi TypeScript compiler), trình duyệt không có.', hint: 'Cài nền tảng trên máy để có đủ kiểm tra.' },
};
const explainError = (e) => (/Expected:|Received|expect\(received\)/.test(String(e?.message)) ? EXPLAIN.assertion : /TypeError|ReferenceError|is not a function|is not defined|Cannot read/.test(`${e?.name}: ${e?.message}`) ? EXPLAIN.runtime : EXPLAIN.thrown);

/**
 * Run a category-A exercise in the page. `ex` is the static exercise data (code, visibleSpec,
 * hiddenSpec, sandbox, rules, checksRaw); returns a result shaped like the server's.
 */
export async function runInBrowser(ex, code) {
  const started = performance.now();
  const ts = await loadTypeScript();
  const result = { runId: `browser-${Date.now()}`, exerciseId: ex.id, passed: false, phase: 'done', durationMs: 0, rules: [], warnings: [], compile: [], loadErrors: [], tests: [], checks: [], log: '' };
  const source = stripComments(code);
  for (const rule of ex.rules?.require ?? []) result.rules.push({ ok: new RegExp(rule.pattern, rule.flags ?? '').test(source), vi: rule.vi });
  for (const rule of ex.rules?.forbid ?? []) result.rules.push({ ok: !new RegExp(rule.pattern, rule.flags ?? '').test(source), vi: rule.vi });

  const work = transpile(ts, code, 'work.ts');
  if (work.diagnostics.length) {
    result.compile = work.diagnostics.map((d) => ({ ...d, explanation: EXPLAIN.compile }));
    result.phase = 'compile';
    result.durationMs = performance.now() - started;
    return result;
  }
  const shimUrl = blobUrl(SHIM);
  const sandboxUrl = ex.sandbox ? blobUrl(transpile(ts, ex.sandbox, 'sandbox.ts').js) : null;
  const base = [[(s) => s === '@playwright/test', shimUrl], ...(sandboxUrl ? [[(s) => /(^@utils\/sandbox$|kit\/utils\/sandbox$)/.test(s), sandboxUrl]] : [])];
  const workLinked = relink(work.js, base);
  const workUrl = blobUrl(workLinked.code);
  const map = [...base, [(s) => s === '@work' || /^\.\/work(\.ts)?$/.test(s), workUrl]];

  const logs = [];
  const original = { log: console.log, info: console.info, warn: console.warn };
  for (const [file, spec] of [['visible.spec.ts', ex.visibleSpec], ['hidden.spec.ts', ex.hiddenSpec]]) {
    if (!spec) continue;
    const hidden = file === 'hidden.spec.ts';
    const linked = relink(transpile(ts, spec, file).js, map);
    if (linked.missing) {
      if (hidden) result.tests.push({ title: 'Bộ test ẩn (cần bản local)', file, hidden: false, status: 'skipped', durationMs: 0, steps: [], attachments: [], stdout: '', error: { message: `needs "${linked.missing}"`, explanation: EXPLAIN.unsupported } });
      continue;
    }
    const registry = (globalThis.__lacRegistry = { tests: [], hooks: { beforeAll: [], beforeEach: [], afterEach: [], afterAll: [] } });
    let stdout = '';
    const capture = (...args) => { const line = args.map((a) => (typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch { return String(a); } })())).join(' '); stdout += line + '\n'; logs.push(line); };
    console.log = console.info = console.warn = capture;
    try {
      await import(/* @vite-ignore */ blobUrl(linked.code + `\n//# sourceURL=${file}`));
    } catch (error) {
      result.loadErrors.push({ message: `${error?.name ?? 'Error'}: ${error?.message ?? error}`, explanation: explainError(error) });
      Object.assign(console, original);
      continue;
    }
    for (const fn of registry.hooks.beforeAll) await fn({});
    for (const t of registry.tests) {
      stdout = '';
      const t0 = performance.now();
      let error;
      try {
        for (const fn of registry.hooks.beforeEach) await fn({});
        await Promise.race([t.fn({}), new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('Test timeout of 30000ms exceeded.'), { timeout: true })), 30_000))]);
        for (const fn of registry.hooks.afterEach) await fn({});
      } catch (e) { error = e; }
      result.tests.push({
        title: t.title, file, hidden, status: error ? 'failed' : 'passed', durationMs: Math.round(performance.now() - t0), steps: [], attachments: [], stdout,
        error: error ? { message: `${error?.name && error.name !== 'AssertionError' ? error.name + ': ' : ''}${error?.message ?? error}`, explanation: error?.timeout ? EXPLAIN.timeout : explainError(error) } : undefined,
      });
    }
    for (const fn of registry.hooks.afterAll) await fn({});
    Object.assign(console, original);
  }
  Object.assign(console, original);

  const visible = result.tests.filter((t) => !t.hidden);
  for (const c of ex.checksRaw ?? []) {
    if (c.type === 'stdout') result.checks.push({ ok: visible.some((t) => new RegExp(c.pattern).test(t.stdout)), vi: c.vi });
    else if (c.type === 'testsRan') result.checks.push({ ok: visible.filter((t) => t.status !== 'skipped').length === c.count, vi: c.vi });
  }
  result.log = logs.join('\n');
  result.passed = !result.loadErrors.length && result.tests.length > 0 && result.tests.every((t) => t.status === 'passed' || t.status === 'skipped') && result.rules.every((r) => r.ok) && result.checks.every((c) => c.ok);
  result.durationMs = Math.round(performance.now() - started);
  return result;
}

// ---------- "▶ Thử ngay" snippets in the syntax handbook ----------
const formatValue = (v) => {
  if (typeof v === 'string') return v;
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (v === undefined) return 'undefined';
  if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
  if (v instanceof Map) return `Map(${v.size}) ${JSON.stringify([...v])}`;
  if (v instanceof Set) return `Set(${v.size}) ${JSON.stringify([...v])}`;
  try { return JSON.stringify(v); } catch { return String(v); }
};

/**
 * Run a small TypeScript/JavaScript snippet in the page and return what it printed.
 * Types are stripped (not checked); `import`/`export` are not available in snippets.
 */
export async function runSnippet(source) {
  const ts = await loadTypeScript();
  const out = ts.transpileModule(source, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
  const syntaxError = (out.diagnostics ?? [])[0];
  if (syntaxError) {
    const pos = syntaxError.file && syntaxError.start !== undefined ? syntaxError.file.getLineAndCharacterOfPosition(syntaxError.start).line + 1 : '?';
    return { lines: [], error: `Lỗi cú pháp ở dòng ${pos}: ${ts.flattenDiagnosticMessageText(syntaxError.messageText, ' ')}` };
  }
  const js = out.outputText.replace(/^\s*export\s+(?=(const|let|function|class|async|enum|type|interface)\b)/gm, '').replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, '');
  const lines = [];
  const log = (kind) => (...args) => lines.push((kind === 'log' ? '' : `[${kind}] `) + args.map(formatValue).join(' '));
  const fakeConsole = { log: log('log'), info: log('log'), warn: log('warn'), error: log('error'), table: (v) => lines.push(formatValue(v)) };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  try {
    const run = new AsyncFunction('console', js);
    await Promise.race([run(fakeConsole), new Promise((_, reject) => setTimeout(() => reject(new Error('Đoạn code chạy quá 5 giây (có Promise nào không bao giờ xong?)')), 5000))]);
    return { lines, error: null };
  } catch (error) {
    return { lines, error: `${error?.name ?? 'Error'}: ${error?.message ?? error}` };
  }
}
