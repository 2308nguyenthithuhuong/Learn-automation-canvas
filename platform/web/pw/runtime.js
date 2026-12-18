// The in-browser Playwright runner. Runs a category-B/C exercise inside the learning page:
//   1. the code rules, then the TypeScript transpiler (syntax only, no type-check);
//   2. the learner's file + the practice kit are linked as ES modules (blob URLs);
//   3. `@playwright/test` resolves to this runner's `test` / `expect`, and `page` is a real
//      <iframe> showing Mini Ops (see page.js) that the code drives with DOM events;
//   4. the same hidden checks as the local platform (app events, backend state, output files…).
// It is NOT Playwright: it re-implements the parts of the Playwright API the course uses, and
// says so when something is missing. The result has the shape the local server returns.
import { createExpect } from './expect.js';
import { APIRequestContext, Browser, ClosedError, Unsupported, sleep } from './page.js';
import { explain, missingAwaitWarnings } from './explain.js';
import { MemoryFs } from './node.js';

let tsReady;
export function loadTypeScript() {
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

/** The run in progress; the `test` / `expect` objects learners import read it at call time. */
let current = null;
export const currentRun = () => current;

/** Every Mini Ops document calls this from its <head> (see build-static.mjs) before its modules run. */
window.__LAC_HOOK__ = {
  attach(win) {
    for (const c of current?.contexts ?? []) for (const p of c._pages) if (!p._closed && p._frame.contentWindow === win) p._attach(win);
  },
};

// ---------- source maps (line mapping for error locations) ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function lineMap(sourceMapText) {
  const map = new Map();
  if (!sourceMapText) return map;
  const { mappings } = JSON.parse(sourceMapText);
  let srcLine = 0;
  mappings.split(';').forEach((group, genLine) => {
    for (const seg of group.split(',')) {
      if (!seg) continue;
      const values = [];
      let value = 0, shift = 0;
      for (const ch of seg) {
        const digit = B64.indexOf(ch);
        value += (digit & 31) << shift;
        if (digit & 32) shift += 5;
        else { values.push(value & 1 ? -(value >> 1) : value >> 1); value = 0; shift = 0; }
      }
      if (values.length >= 4) { srcLine += values[2]; if (!map.has(genLine + 1)) map.set(genLine + 1, srcLine + 1); }
    }
  });
  return map;
}

// ---------- module graph ----------
const PW_URL = new URL('./playwright-test.js', import.meta.url).href;
const NODE_URL = (name) => new URL(`./node-${name}.js`, import.meta.url).href;

function resolveSpecifier(from, spec, files) {
  if (/^(@playwright\/test|playwright\/test|@playwright\/test\/reporter)$/.test(spec)) return { url: PW_URL };
  const node = /^(?:node:)?(fs|path|os|fs\/promises|url|util|crypto|child_process)$/.exec(spec);
  if (node) {
    if (['fs', 'path', 'os', 'fs/promises'].includes(node[1])) return { url: NODE_URL(node[1].replace('/', '-')) };
    throw new Unsupported(`import '${spec}'`, 'only fs, path and os exist in the browser');
  }
  let path;
  if (spec === '@fixtures') path = 'kit/fixtures.ts';
  else if (spec === '@env') path = 'kit/env.ts';
  else if (spec.startsWith('@utils/')) path = `kit/utils/${spec.slice(7)}`;
  else if (spec.startsWith('.')) {
    const parts = from.split('/').slice(0, -1);
    for (const seg of spec.split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
    path = parts.join('/');
  } else throw new Error(`Cannot find module '${spec}' imported from ${from}`);
  path = path.replace(/\.(js|ts)$/, '');
  const hit = [`${path}.ts`, `${path}/index.ts`].find((p) => p in files);
  if (!hit) throw new Error(`Cannot find module '${spec}' imported from ${from}`);
  return { file: hit };
}

const IMPORT_RE = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\2/g;

function buildModules(ts, files, entries, run) {
  const built = new Map(); // file -> url
  const visiting = new Set();
  const visit = (file) => {
    if (built.has(file)) return built.get(file);
    if (visiting.has(file)) throw new Error(`Circular import involving ${file}`);
    visiting.add(file);
    const out = ts.transpileModule(files[file], {
      fileName: file,
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, sourceMap: true, removeComments: true, isolatedModules: true, useDefineForClassFields: true },
    });
    let js = out.outputText.replace(/\/\/# sourceMappingURL=.*$/m, '');
    js = js.replace(IMPORT_RE, (all, head, quote, spec) => {
      const r = resolveSpecifier(file, spec, files);
      return `${head}${quote}${r.url ?? visit(r.file)}${quote}`;
    });
    // Node-style globals the kit and some exercises use; on line 1 so line numbers do not move.
    const prelude = 'const process = globalThis.__lacPW.process, fetch = globalThis.__lacPW.fetch;';
    const url = URL.createObjectURL(new Blob([prelude + js + `\n//# sourceURL=${file}`], { type: 'text/javascript' }));
    run.sources.set(url, { file, lines: lineMap(out.sourceMapText) });
    run.sources.set(file, { file, lines: lineMap(out.sourceMapText) });
    visiting.delete(file);
    built.set(file, url);
    return url;
  };
  return entries.map(visit);
}

/** Find the first stack frame in one of `files` and map it back to the TypeScript line. */
function locate(run, error, files) {
  const stack = String(error?.stack ?? '');
  for (const m of stack.matchAll(/(blob:[^\s)]+?|[\w./-]+\.ts):(\d+):(\d+)/g)) {
    const src = run.sources.get(m[1]);
    if (!src || !files.includes(src.file)) continue;
    const line = src.lines.get(Number(m[2])) ?? Number(m[2]);
    return { file: src.file, line, column: Number(m[3]) };
  }
  return null;
}

// ---------- the test registry ----------
class Suite {
  constructor(title, parent, file) {
    Object.assign(this, { title, parent, file, entries: [], hooks: { beforeAll: [], beforeEach: [], afterEach: [], afterAll: [] }, mode: parent?.mode === 'serial' ? 'serial' : 'default', use: {}, skip: null, only: false, timeout: undefined, tags: [], annotations: [] });
  }
  titlePath() { return this.parent ? [...this.parent.titlePath(), this.title].filter(Boolean) : []; }
  chain() { return this.parent ? [...this.parent.chain(), this] : [this]; }
}

const TAG_RE = /(^|\s)(@[\w-]+)/g;

function paramNames(fn) {
  const src = Function.prototype.toString.call(fn);
  const arrow = src.indexOf('=>');
  const open = src.indexOf('(');
  if (open < 0 || (arrow >= 0 && arrow < open)) return [];
  let i = open + 1;
  while (/\s/.test(src[i])) i++;
  if (src[i] !== '{') return [];
  let depth = 0, start = i + 1, end = i;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (!depth) { end = j; break; } }
  }
  const body = src.slice(start, end);
  const names = [];
  let d = 0, token = '';
  for (const ch of body + ',') {
    if ('{[('.includes(ch)) d++;
    else if ('}])'.includes(ch)) d--;
    if (ch === ',' && d === 0) { const name = token.split(/[:=]/)[0].trim(); if (name && !name.startsWith('...')) names.push(name); token = ''; } else token += ch;
  }
  return names;
}

function normalizeFixtures(defs) {
  const out = {};
  for (const [name, raw] of Object.entries(defs)) {
    let value = raw, opts = {};
    if (Array.isArray(raw) && raw.length === 2 && raw[1] && typeof raw[1] === 'object' && !Array.isArray(raw[1]) && ('scope' in raw[1] || 'auto' in raw[1] || 'option' in raw[1] || 'timeout' in raw[1] || 'box' in raw[1] || 'title' in raw[1])) [value, opts] = raw;
    out[name] = typeof value === 'function' ? { fn: value, deps: paramNames(value), ...opts } : { value, ...opts };
  }
  return out;
}

const SKIP = Symbol('skip');
class SkipSignal extends Error { constructor(reason) { super(reason ?? 'skipped'); this[SKIP] = true; } }

function makeTest(layers) {
  const reg = () => {
    const run = current;
    if (!run) throw new Error('test() called outside a run');
    return run;
  };
  const parseArgs = (args) => {
    const title = args[0];
    const details = typeof args[1] === 'object' && args[1] !== null && typeof args[1] !== 'function' ? args[1] : {};
    const fn = typeof args[1] === 'function' ? args[1] : args[2];
    return { title, details, fn };
  };
  const tagsOf = (title, details) => [...[...String(title).matchAll(TAG_RE)].map((m) => m[2]), ...[details.tag ?? []].flat()];
  const declare = (args, flags = {}) => {
    const run = reg();
    if (run.phase !== 'collect') throw new Error('Playwright Test did not expect test() to be called here.\nMost common reasons include:\n- You are calling test() inside another test or a hook.');
    const { title, details, fn } = parseArgs(args);
    const suite = run.suite;
    const err = new Error();
    run.tests.push({ title, fn, suite, layers, file: run.collectingFile, tags: [...suite.chain().flatMap((s) => s.tags), ...tagsOf(title, details)], annotations: [...[details.annotation ?? []].flat()], location: locate(run, err, [run.collectingFile]), ...flags });
    suite.entries.push(run.tests.at(-1));
  };
  const test = (...args) => declare(args);
  test.only = (...args) => declare(args, { only: true });
  const describe = (mode, flags = {}) => (...args) => {
    const run = reg();
    let { title, details, fn } = parseArgs(args);
    if (typeof title === 'function') { fn = title; title = ''; }
    const suite = new Suite(title, run.suite, run.collectingFile);
    if (mode) suite.mode = mode;
    Object.assign(suite, flags);
    suite.tags = tagsOf(title, details);
    run.suite.entries.push(suite);
    const parent = run.suite;
    run.suite = suite;
    try { fn(); } finally { run.suite = parent; }
  };
  test.describe = describe(null);
  test.describe.serial = describe('serial');
  test.describe.serial.only = describe('serial', { only: true });
  test.describe.parallel = describe('parallel');
  test.describe.parallel.only = describe('parallel', { only: true });
  test.describe.only = describe(null, { only: true });
  test.describe.skip = describe(null, { skip: 'describe.skip' });
  test.describe.fixme = describe(null, { skip: 'describe.fixme' });
  test.describe.configure = (o = {}) => { const run = reg(); if (o.mode) run.suite.mode = o.mode; if (o.timeout) run.suite.timeout = o.timeout; };
  for (const hook of ['beforeAll', 'beforeEach', 'afterEach', 'afterAll']) {
    test[hook] = (a, b) => { const run = reg(); run.suite.hooks[hook].push({ fn: typeof a === 'function' ? a : b, title: typeof a === 'string' ? a : hook, layers }); };
  }
  const skipLike = (kind) => (...args) => {
    const run = reg();
    if (run.phase === 'collect') {
      if (typeof args[0] === 'string' && typeof args.at(-1) === 'function') return declare(args, { skip: kind });
      if (args.length === 0) { run.suite.skip = kind; return; }
      const cond = args[0];
      if (typeof cond === 'function') { run.suite.hooks.beforeEach.unshift({ fn: async (fx) => { if (await cond(fx)) throw new SkipSignal(args[1]); }, title: kind, layers }); return; }
      if (cond) run.suite.skip = args[1] ?? kind;
      return;
    }
    if (args.length === 0 || (typeof args[0] !== 'function' && args[0])) {
      if (kind === 'fail') { run.testInfo.expectedStatus = 'failed'; return; }
      if (kind === 'slow') { run.testInfo.setTimeout(run.testInfo.timeout * 3); return; }
      throw new SkipSignal(args[1] ?? kind);
    }
  };
  test.skip = skipLike('skip');
  test.fixme = skipLike('fixme');
  test.fail = skipLike('fail');
  test.slow = (...args) => { const run = reg(); if (run.phase === 'collect') { run.suite.timeout = (run.suite.timeout ?? run.defaultTimeout) * 3; return; } if (args.length === 0 || args[0]) run.testInfo.setTimeout(run.testInfo.timeout * 3); };
  test.use = (options) => { const run = reg(); Object.assign(run.suite.use, options); };
  test.setTimeout = (ms) => { const run = reg(); if (run.phase === 'collect') run.suite.timeout = ms; else run.testInfo.setTimeout(ms); };
  test.info = () => { const run = reg(); if (!run.testInfo) throw new Error('test.info() can only be called while a test is running'); return run.testInfo; };
  test.step = async (title, fn, options = {}) => reg().step(title, fn, options);
  test.step.skip = async (title) => { reg().step(title, async () => {}, { skipped: true }); };
  test.extend = (defs) => makeTest([...layers, normalizeFixtures(defs)]);
  test.expect = (...a) => reg().expect(...a);
  Object.defineProperty(test.expect, 'soft', { get: () => reg().expect.soft });
  return test;
}

// ---------- built-in fixtures ----------
const BUILTIN = normalizeFixtures({
  browserName: ['chromium', { scope: 'worker', option: true }],
  headless: [true, { scope: 'worker', option: true }],
  baseURL: [undefined, { option: true }],
  storageState: [undefined, { option: true }],
  viewport: [undefined, { option: true }],
  browser: [async ({}, use) => { await use(current.browser); }, { scope: 'worker' }],
  context: async ({ browser, storageState, viewport, baseURL }, use) => {
    const context = await browser.newContext({ storageState, viewport, baseURL });
    await use(context);
    await context.close();
  },
  page: async ({ context }, use) => { const page = await context.newPage(); await use(page); },
  request: async ({ baseURL }, use) => { await use(new APIRequestContext(current, { baseURL: baseURL ?? current.baseURL })); },
  playwright: [async ({}, use) => { await use({ request: { newContext: async (o = {}) => new APIRequestContext(current, o) }, chromium: { name: () => 'chromium' } }); }, { scope: 'worker' }],
});

export const baseTest = makeTest([BUILTIN]);

/** Set up the fixtures a function asks for; returns { values, teardown }. */
async function setupFixtures(run, layers, wanted, testInfo, use, workerCache) {
  const instances = new Map();
  const teardowns = [];
  const find = (name, below = layers.length) => {
    for (let i = below - 1; i >= 0; i--) if (layers[i][name]) return { def: layers[i][name], level: i };
    return null;
  };
  const get = async (name, below = layers.length) => {
    const key = `${name}@${below}`;
    if (instances.has(key)) return instances.get(key);
    const found = find(name, below);
    if (!found) {
      if (name in use) return use[name];
      throw new Error(`Test has unknown parameter "${name}".`);
    }
    const { def, level } = found;
    if (def.option && name in use) { instances.set(key, use[name]); return use[name]; }
    if (!def.fn) { instances.set(key, def.value); return def.value; }
    const cacheKey = def.scope === 'worker' ? def : null;
    if (cacheKey && workerCache.has(cacheKey)) return workerCache.get(cacheKey);
    const deps = {};
    for (const d of def.deps) deps[d] = await get(d, d === name ? level : layers.length);
    let release;
    const done = new Promise((r) => { release = r; });
    let gotValue, failed;
    const valuePromise = new Promise((res, rej) => { gotValue = res; failed = rej; });
    const finished = Promise.resolve()
      .then(() => def.fn(deps, async (value) => { gotValue(value); await done; }, testInfo))
      .then(() => gotValue(undefined), (e) => { failed(e); throw e; });
    finished.catch(() => {});
    const value = await valuePromise;
    instances.set(key, value);
    const teardown = async () => { release(); await finished; };
    if (cacheKey) { workerCache.set(cacheKey, value); run.workerTeardowns.push(teardown); } else teardowns.push(teardown);
    return value;
  };
  const values = {};
  for (const layer of layers) for (const [name, def] of Object.entries(layer)) if (def.auto) await get(name);
  for (const name of wanted) values[name] = await get(name);
  return {
    values,
    teardown: async () => {
      let first;
      for (const t of teardowns.reverse()) { try { await t(); } catch (e) { first ??= e; } }
      if (first) throw first;
    },
  };
}

// ---------- the stage: where the pages are shown ----------
function makeStage(container) {
  const pages = [];
  let shown = null;
  const layout = () => {
    if (!container) return;
    const width = container.clientWidth || 640;
    for (const p of pages) {
      const box = p._frame.parentElement;
      const scale = Math.min(1, width / p._viewport.width);
      p._frame.style.transform = `scale(${scale})`;
      box.style.height = `${Math.round(p._viewport.height * scale)}px`;
    }
  };
  const show = (page) => {
    shown = page;
    for (const p of pages) p._frame.parentElement.classList.toggle('is-shown', p === page);
    if (container) container.querySelector('.pw-stage__url').textContent = page ? `trang ${page._id} · ${page.url()}` : '';
  };
  const ro = container ? new ResizeObserver(layout) : null;
  ro?.observe(container);
  return {
    addPage(page) {
      const box = document.createElement('div');
      box.className = 'pw-stage__page';
      box.append(page._frame);
      (container?.querySelector('.pw-stage__pages') ?? document.body).append(box);
      pages.push(page);
      layout();
      show(page);
    },
    removePage(page) {
      // Keep the last page on screen after the run so the learner sees where the test ended.
      const i = pages.indexOf(page);
      if (i < 0) return;
      if (pages.length > 1 || !container) { page._frame.parentElement.remove(); pages.splice(i, 1); show(pages.at(-1) ?? null); }
      else page._frame.parentElement.classList.add('is-ended');
    },
    show,
    layout,
    tick() { if (shown && container) container.querySelector('.pw-stage__url').textContent = `trang ${shown._id} · ${shown.url()}`; },
    dispose() { ro?.disconnect(); },
  };
}

// ---------- screenshots: the page's DOM rendered through SVG, canvases copied as images ----------
async function renderScreenshot(page, element) {
  const doc = page._doc;
  const win = page._win;
  const vw = page._viewport.width, vh = page._viewport.height;
  const target = element ?? doc.documentElement;
  const rect = element ? element.getBoundingClientRect() : { x: 0, y: 0, width: vw, height: vh };
  const width = Math.max(1, Math.round(rect.width)), height = Math.max(1, Math.round(rect.height));
  const out = document.createElement('canvas');
  out.width = width; out.height = height;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
  try {
    if (element?.localName === 'canvas') {
      ctx.drawImage(element, 0, 0, width, height);
    } else {
      const css = [...doc.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join('\n'); } catch { return ''; } }).join('\n');
      const clone = doc.documentElement.cloneNode(true);
      const srcCanvases = [...doc.querySelectorAll('canvas')];
      [...clone.querySelectorAll('canvas')].forEach((c, i) => {
        const img = doc.createElement('img');
        try { img.src = srcCanvases[i].toDataURL(); } catch { /* tainted */ }
        img.setAttribute('style', `width:${srcCanvases[i].clientWidth}px;height:${srcCanvases[i].clientHeight}px;${c.getAttribute('style') ?? ''}`);
        img.className = c.className;
        c.replaceWith(img);
      });
      for (const s of clone.querySelectorAll('script, link[rel=stylesheet]')) s.remove();
      const srcInputs = [...doc.querySelectorAll('input, textarea')];
      [...clone.querySelectorAll('input, textarea')].forEach((el, i) => { if (srcInputs[i]) { el.setAttribute('value', srcInputs[i].value); if (srcInputs[i].checked) el.setAttribute('checked', ''); } });
      const style = doc.createElement('style');
      style.textContent = css;
      clone.querySelector('head')?.append(style);
      const xml = new XMLSerializer().serializeToString(clone);
      const scrollX = win.scrollX, scrollY = win.scrollY;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject x="${-rect.x - scrollX}" y="${-rect.y - scrollY}" width="${vw + scrollX}" height="${Math.max(vh, doc.documentElement.scrollHeight)}">${xml}</foreignObject></svg>`;
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      ctx.drawImage(img, 0, 0);
    }
  } catch { /* an approximate (blank) screenshot is still a screenshot file */ }
  const blob = await new Promise((r) => out.toBlob(r, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

// ---------- checks (same semantics as the local platform) ----------
function matches(data, match) {
  if (Array.isArray(match)) {
    if (!Array.isArray(data) || data.length !== match.length) return false;
    const rest = [...data];
    return match.every((m) => { const i = rest.findIndex((d) => matches(d, m)); if (i < 0) return false; rest.splice(i, 1); return true; });
  }
  if (match && typeof match === 'object') {
    if (!data || typeof data !== 'object') return false;
    return Object.entries(match).every(([k, v]) => matches(data[k], v));
  }
  return data === match;
}

function runChecks(checks, run, tests) {
  const visible = tests.filter((t) => !t.hidden);
  const events = run.events;
  return checks.map((check) => {
    switch (check.type) {
      case 'event': {
        const count = events.filter((e) => e.name === check.name && (!check.match || matches(e.data, check.match))).length;
        return { ok: count >= (check.min ?? 1) && (check.max === undefined || count <= check.max), vi: check.vi, detail: `ghi nhận ${count} lần` };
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
        return { ok: visible.some((t) => t.attachments.some((a) => re.test(a.name) || re.test(a.file ?? ''))), vi: check.vi };
      }
      case 'state': {
        const value = check.path.split('.').reduce((v, k) => (v && typeof v === 'object' ? v[k] : undefined), run.backend.state);
        return { ok: matches(value, check.match), vi: check.vi, detail: JSON.stringify(value)?.slice(0, 300) ?? 'không có' };
      }
      case 'outputFile': {
        const file = `${run.outputDir}/${check.file}`;
        if (!run.fs.existsSync(file)) return { ok: false, vi: check.vi, detail: `không có file ${check.file}` };
        const text = run.fs.readFileSync(file, 'utf-8');
        if (check.pattern && !new RegExp(check.pattern).test(text)) return { ok: false, vi: check.vi, detail: text.slice(0, 300) };
        if (check.json !== undefined) {
          let parsed;
          try { parsed = JSON.parse(text); } catch { return { ok: false, vi: check.vi, detail: 'file không phải JSON hợp lệ' }; }
          return { ok: matches(parsed, check.json), vi: check.vi, detail: text.slice(0, 300) };
        }
        return { ok: true, vi: check.vi };
      }
      case 'stdout': {
        const re = new RegExp(check.pattern);
        return { ok: visible.some((t) => re.test(t.stdout)), vi: check.vi };
      }
      default: return { ok: false, vi: check.vi, detail: `kiểu kiểm tra ${check.type} chưa hỗ trợ` };
    }
  });
}

const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

// ---------- the run ----------
/**
 * Run a Playwright exercise in the page.
 * `ex`: exercise data (file, code, visibleSpec, hiddenSpec, scenario, rules, checksRaw, grep,
 * timeoutMs, ignoreTestOutcome, use); `kit`: { 'kit/fixtures.ts': source, … };
 * `stage`: the element that shows the pages; `onEvent(text)`: progress lines.
 */
export async function runPlaywright(ex, code, { kit = {}, stage: stageEl = null, onEvent = () => {} } = {}) {
  const started = performance.now();
  const result = { runId: `browser-${Date.now()}`, exerciseId: ex.id, passed: false, phase: 'rules', durationMs: 0, rules: [], warnings: [], compile: [], loadErrors: [], tests: [], checks: [], log: '', engine: 'browser' };
  const finish = (phase) => { result.phase = phase; result.durationMs = Math.round(performance.now() - started); return result; };

  const source = stripComments(code);
  for (const rule of ex.rules?.require ?? []) result.rules.push({ ok: new RegExp(rule.pattern, rule.flags ?? '').test(source), vi: rule.vi });
  for (const rule of ex.rules?.forbid ?? []) result.rules.push({ ok: !new RegExp(rule.pattern, rule.flags ?? '').test(source), vi: rule.vi });
  result.warnings = missingAwaitWarnings(code);

  onEvent('Biên dịch TypeScript');
  const ts = await loadTypeScript();
  const learnerFile = ex.file;
  const syntax = ts.transpileModule(code, { fileName: learnerFile, reportDiagnostics: true, compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  if (syntax.diagnostics?.length) {
    result.compile = syntax.diagnostics.map((d) => {
      const pos = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
      const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      return { line: pos.line + 1, column: pos.character + 1, code: `TS${d.code}`, message, explanation: explain.typescript(`TS${d.code}`, message) };
    });
    return finish('compile');
  }

  // ----- the run context -----
  const origin = location.origin;
  const logLines = [];
  const backendModule = await import('/_mock/backend.js');
  await import('/_mock/backend/index.js');
  const run = {
    phase: 'collect', origin, baseURL: origin, scenario: { ...(ex.scenario ?? {}) },
    use: { ...(ex.use ?? {}) },
    timeouts: { action: 5000, navigation: 15000, expect: 5000 },
    defaultTimeout: ex.timeoutMs ?? 30000,
    outputDir: '/run-output',
    events: [], sources: new Map(), contexts: [], workerTeardowns: [],
    fs: new MemoryFs(), aborted: false,
    tests: [], suite: null, collectingFile: null, testInfo: null, currentTest: null,
    log: (line) => { logLines.push(line); },
    reportListenerError: (e) => { if (run.testInfo) run.softError(e); },
  };
  run.backend = backendModule.createBackend(run.scenario);
  run.stage = makeStage(stageEl);
  run.browser = new Browser(run);
  run.expect = createExpect(run);
  run.expectTimeout = () => run.timeouts.expect;
  run.softError = (e) => { run.testInfo?.errors.push(e); };
  run.backendFetch = async (method, url, headers, body) => {
    const path = url.pathname.replace(/^\/app(?=\/)/, '');
    const lowered = Object.fromEntries(Object.entries(headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
    return (await run.backend.handle(method, path, url.searchParams, lowered, body)) ?? { status: 404, body: { error: 'not found' } };
  };
  run.screenshot = async (options, page, element) => {
    const bytes = await renderScreenshot(page, element);
    if (options.path) run.fs.writeFileSync(options.path, bytes);
    return bytes;
  };
  run.step = async (title, fn, options = {}) => {
    const info = run.testInfo;
    const step = { title, status: 'passed', durationMs: 0, steps: [] };
    const parent = info?._stepStack.at(-1);
    (parent ? parent.steps : info?._steps ?? []).push(step);
    if (options.skipped) return undefined;
    info?._stepStack.push(step);
    onEvent(`step: ${title}`);
    const t0 = performance.now();
    try {
      return await fn();
    } catch (e) {
      step.status = 'failed';
      step.error = String(e?.message ?? e).split('\n')[0];
      throw e;
    } finally {
      step.durationMs = Math.round(performance.now() - t0);
      info?._stepStack.pop();
    }
  };
  globalThis.__lacPW = {
    process: { env: { RUN_OUTPUT: run.outputDir, APP_URL: origin, CI: '1', E2E_ENV: undefined }, cwd: () => '/work', platform: 'linux', argv: [], exitCode: 0, on() {} },
    fetch: async (input, init = {}) => {
      const url = new URL(typeof input === 'string' ? input : input.url, origin);
      if (url.origin === origin && /^\/(app\/)?api\//.test(url.pathname)) {
        let body = init.body;
        if (typeof body === 'string') { try { body = JSON.parse(body); } catch { /* text */ } }
        const r = await run.backendFetch((init.method ?? 'GET').toUpperCase(), url, init.headers instanceof Headers ? Object.fromEntries(init.headers) : init.headers, body);
        return new Response(r.body === null || r.body === undefined ? null : JSON.stringify(r.body), { status: r.status === 204 ? 204 : r.status, headers: { 'content-type': 'application/json' } });
      }
      return fetch(input, init);
    },
    fs: run.fs,
  };

  // stdout: the learner's console.log lands in the current test's output.
  const original = { log: console.log, info: console.info, warn: console.warn, error: console.error, debug: console.debug };
  const capture = (kind) => (...args) => {
    const line = args.map((a) => (typeof a === 'string' ? a : a instanceof Error ? `${a.name}: ${a.message}` : (() => { try { return JSON.stringify(a); } catch { return String(a); } })())).join(' ');
    logLines.push(line);
    if (run.currentTest) run.currentTest.stdout += line + '\n';
    if (kind === 'error' || kind === 'warn') original[kind](...args);
  };
  for (const k of Object.keys(original)) console[k] = capture(k);
  current = run;
  const ticker = setInterval(() => run.stage.tick(), 300);

  try {
    // ----- load the modules -----
    onEvent('Nạp file test');
    const files = { ...kit, [learnerFile]: code };
    if (ex.visibleSpec) files['visible.spec.ts'] = ex.visibleSpec;
    if (ex.hiddenSpec) files['hidden.spec.ts'] = ex.hiddenSpec;
    // The spec files are on the (in-memory) disk too, as in a real project: a linter test reads them.
    for (const name of [learnerFile, 'visible.spec.ts', 'hidden.spec.ts']) if (files[name]) run.fs.writeFileSync(`/work/${name}`, files[name]);
    const specFiles = learnerFile === 'reporter.ts' ? ['visible.spec.ts'] : [learnerFile, ...(ex.hiddenSpec ? ['hidden.spec.ts'] : [])];
    let urls;
    try {
      urls = buildModules(ts, files, [...specFiles, ...(learnerFile === 'reporter.ts' ? [learnerFile] : [])], run);
    } catch (e) {
      result.loadErrors.push({ message: `Error: ${e.message}`, explanation: explain.runtime(`Error: ${e.message}`) });
      return finish('load');
    }
    const root = new Suite('', null, null);
    run.suite = root;
    let reporter = null;
    for (let i = 0; i < specFiles.length; i++) {
      const fileSuite = new Suite('', root, specFiles[i]);
      root.entries.push(fileSuite);
      run.suite = fileSuite;
      run.collectingFile = specFiles[i];
      try {
        await import(urls[i]);
      } catch (e) {
        const where = locate(run, e, [learnerFile]);
        const message = `${e?.name ?? 'Error'}: ${e?.message ?? e}`;
        result.loadErrors.push({ message, line: where?.line, explanation: explain.runtime(message) });
      }
    }
    if (learnerFile === 'reporter.ts') {
      try {
        const mod = await import(urls.at(-1));
        const Reporter = mod.default;
        if (typeof Reporter !== 'function') throw new Error('reporter.ts must `export default` a reporter class');
        reporter = new Reporter({});
      } catch (e) {
        const where = locate(run, e, [learnerFile]);
        result.loadErrors.push({ message: `${e?.name ?? 'Error'}: ${e?.message ?? e}`, line: where?.line, explanation: explain.runtime(String(e?.message ?? e)) });
      }
    }
    if (result.loadErrors.length) return finish('load');

    // ----- choose the tests -----
    run.phase = 'run';
    const grep = ex.grep ? new RegExp(ex.grep) : null;
    let tests = run.tests.filter((t) => !grep || grep.test([...t.suite.titlePath(), t.title].join(' ') + ' ' + t.tags.join(' ')));
    const onlyTests = tests.filter((t) => t.only || t.suite.chain().some((s) => s.only));
    if (onlyTests.length) tests = onlyTests;

    const fakeSuite = { title: '', allTests: () => tests.map(toReporterCase), suites: [], tests: [] };
    const callReporter = async (method, ...args) => {
      if (!reporter || typeof reporter[method] !== 'function') return;
      try { await reporter[method](...args); } catch (e) {
        const where = locate(run, e, [learnerFile]);
        result.loadErrors.push({ message: `Error in reporter.${method}: ${e?.name ?? 'Error'}: ${e?.message ?? e}`, line: where?.line, explanation: explain.runtime(String(e?.message ?? e)) });
      }
    };
    const caseMap = new Map();
    function toReporterCase(t) {
      if (caseMap.has(t)) return caseMap.get(t);
      const c = {
        title: t.title, id: `${t.file}-${tests.indexOf(t)}`, tags: t.tags, annotations: t.annotations, expectedStatus: 'passed', retries: 0, results: [], repeatEachIndex: 0, timeout: run.defaultTimeout,
        location: { file: `/work/${t.file}`, line: t.location?.line ?? 0, column: t.location?.column ?? 0 },
        parent: { title: t.suite.title, project: () => ({ name: 'chromium' }), titlePath: () => t.suite.titlePath() },
        titlePath: () => ['', 'chromium', t.file, ...t.suite.titlePath(), t.title],
        outcome: () => { const s = c.results.at(-1)?.status; return s === 'skipped' ? 'skipped' : s === c.expectedStatus ? 'expected' : 'unexpected'; },
        ok: () => ['expected', 'skipped', 'flaky'].includes(c.outcome()),
      };
      caseMap.set(t, c);
      return c;
    }
    await callReporter('onBegin', { workers: 1, projects: [{ name: 'chromium' }], rootDir: '/work' }, fakeSuite);

    // ----- run them -----
    const workerCache = new Map();
    const startedSuites = new Set();
    const failedSerial = new Set();
    const remaining = (suite) => tests.filter((t) => t.suite.chain().includes(suite) && !t._done).length;

    for (const t of tests) {
      const chain = t.suite.chain();
      const tr = { title: [...t.suite.titlePath(), t.title].filter(Boolean).join(' › '), file: t.file, hidden: t.file === 'hidden.spec.ts', status: 'passed', durationMs: 0, steps: [], attachments: [], stdout: '' };
      const t0 = performance.now();
      run.currentTest = tr;
      onEvent(`test: ${tr.title}`);
      const use = Object.assign({}, ...chain.map((s) => s.use));
      const timeout = [...chain].reverse().find((s) => s.timeout)?.timeout ?? run.defaultTimeout;
      const info = makeTestInfo(run, t, tr, timeout, use);
      run.testInfo = info;
      const rcase = toReporterCase(t);
      const rresult = { status: 'passed', duration: 0, startTime: new Date(), error: undefined, errors: [], attachments: info.attachments, steps: [], retry: 0, stdout: [], stderr: [], workerIndex: 0, parallelIndex: 0 };
      rcase.results.push(rresult);
      await callReporter('onTestBegin', rcase, rresult);

      const skipReason = t.skip ?? chain.map((s) => s.skip).find(Boolean) ?? ([...failedSerial].some((s) => chain.includes(s)) ? 'serial' : null);
      if (skipReason) {
        tr.status = 'skipped';
      } else {
        run.timeouts.action = use.actionTimeout ?? 5000;
        run.timeouts.navigation = use.navigationTimeout ?? 15000;
        run.baseURL = use.baseURL ?? origin;
        let teardown = async () => {};
        const contextsBefore = run.contexts.length;
        const body = async () => {
          for (const s of chain) {
            if (startedSuites.has(s)) continue;
            startedSuites.add(s);
            for (const h of s.hooks.beforeAll) {
              const fx = await setupFixtures(run, h.layers, paramNames(h.fn), info, use, workerCache);
              s._hookTeardowns = [...(s._hookTeardowns ?? []), fx.teardown];
              await h.fn(fx.values, info);
            }
          }
          const fx = await setupFixtures(run, t.layers, [...new Set([...paramNames(t.fn), ...chain.flatMap((s) => s.hooks.beforeEach.concat(s.hooks.afterEach).flatMap((h) => paramNames(h.fn)))])], info, use, workerCache);
          teardown = fx.teardown;
          for (const s of chain) for (const h of s.hooks.beforeEach) await h.fn(fx.values, info);
          let bodyError;
          try {
            await t.fn(fx.values, info);
          } catch (e) { bodyError = e; }
          info.status = bodyError?.[SKIP] ? 'skipped' : bodyError || info.errors.length ? 'failed' : 'passed';
          if (bodyError) info.errors.unshift(bodyError);
          for (const s of [...chain].reverse()) for (const h of s.hooks.afterEach) await h.fn(fx.values, info);
          if (bodyError) { info.errors.shift(); throw bodyError; }
          // Evidence the config asks for: a trace for every test with trace 'on', a screenshot on failure.
          if (use.trace === 'on' || use.trace === true) await addTrace(run, info, t);
        };
        let error;
        try {
          await withTestTimeout(run, info, body);
        } catch (e) { error = e; }
        // The page on show when the test ended: the failure screenshot is taken from it, before teardown.
        const lastPage = run.contexts.slice(contextsBefore).flatMap((c) => c._pages).filter((p) => !p._closed).at(-1);
        let shot;
        if ((error || info.errors.length) && lastPage && lastPage.url() !== 'about:blank' && !error?.[SKIP]) { try { shot = await renderScreenshot(lastPage); } catch { /* ignore */ } }
        // Close what the test opened (pending waits then end with "page closed").
        try { await teardown(); } catch (e) { error ??= e; }
        for (const c of run.contexts.slice(contextsBefore)) await c.close().catch(() => {});
        run.aborted = false;
        if (error?.[SKIP]) { tr.status = 'skipped'; error = undefined; }
        if ((error || info.errors.length) && (use.trace === 'on' || use.trace === 'retain-on-failure' || use.trace === true)) await addTrace(run, info, t);
        if ((error || info.errors.length) && lastPage) {
          try {
            const file = info.outputPath('test-failed-1.png');
            if (!shot) throw new Error('no screenshot');
            run.fs.writeFileSync(file, shot);
            info.attachments.push({ name: 'screenshot', contentType: 'image/png', path: file });
          } catch { /* the page is gone */ }
        }
        const errors = [...(error ? [error] : []), ...info.errors];
        if (errors.length) {
          const e = errors[0];
          tr.status = e?.timedOut ? 'timedOut' : 'failed';
          if (info.expectedStatus === 'failed') tr.status = 'passed';
          const message = errorText(e);
          const where = locate(run, e, [learnerFile, 'visible.spec.ts', 'hidden.spec.ts']);
          tr.error = { message, line: where?.file === learnerFile ? where.line : undefined, column: where?.column, explanation: explain.runtime(message) };
          if (errors.length > 1) tr.error.message += `\n\n(+${errors.length - 1} lỗi khác từ expect.soft)\n` + errors.slice(1).map(errorText).join('\n\n');
          if (t.suite.chain().some((s) => s.mode === 'serial')) for (const s of chain) if (s.mode === 'serial') failedSerial.add(s);
        } else if (info.expectedStatus === 'failed') {
          tr.status = 'failed';
          tr.error = { message: 'Expected to fail, but passed.', explanation: explain.runtime('Expected to fail, but passed.') };
        }
      }
      t._done = true;
      for (const s of [...chain].reverse()) {
        if (!startedSuites.has(s) || remaining(s) > 0 || s._ended) continue;
        s._ended = true;
        for (const h of s.hooks.afterAll) {
          try {
            const fx = await setupFixtures(run, h.layers, paramNames(h.fn), info, use, workerCache);
            await h.fn(fx.values, info);
            await fx.teardown();
          } catch (e) { if (tr.status === 'passed') { tr.status = 'failed'; tr.error = { message: errorText(e), explanation: explain.runtime(errorText(e)) }; } }
        }
        for (const td of s._hookTeardowns ?? []) await td().catch(() => {});
      }
      tr.durationMs = Math.round(performance.now() - t0);
      tr.steps = info._steps;
      tr.attachments = info.attachments.map((a) => ({
        name: a.name, contentType: a.contentType,
        file: a.path ? a.path.replace(/^\/run-output\//, '') : undefined,
        url: a.contentType === 'image/png' ? toObjectUrl(run, a) : undefined,
      }));
      result.tests.push(tr);
      rresult.status = tr.status;
      rresult.duration = tr.durationMs;
      if (tr.error) { rresult.error = { message: tr.error.message, stack: tr.error.message }; rresult.errors = [rresult.error]; }
      rresult.stdout = tr.stdout ? [tr.stdout] : [];
      rresult.steps = tr.steps.map((s) => ({ title: s.title, duration: s.durationMs, error: s.error ? { message: s.error } : undefined, steps: [] }));
      run.currentTest = null;
      run.testInfo = null;
      await callReporter('onTestEnd', rcase, rresult);
    }
    for (const td of run.workerTeardowns.reverse()) await td().catch(() => {});
    const status = result.tests.some((t) => t.status === 'failed' || t.status === 'timedOut') ? 'failed' : 'passed';
    await callReporter('onEnd', { status, startTime: new Date(started), duration: Math.round(performance.now() - started) });

    // ----- verdict -----
    await sleep(300);
    result.checks = runChecks(ex.checksRaw ?? [], run, result.tests);
    const visible = result.tests.filter((t) => !t.hidden);
    const testsOk = visible.length > 0 && (!!ex.ignoreTestOutcome || result.tests.every((t) => t.status === 'passed' || (t.status === 'skipped' && !t.hidden && !!ex.grep)));
    if (!visible.length && !result.loadErrors.length) {
      result.loadErrors.push({ message: 'No tests found', explanation: { category: 'no-tests', label: 'Không có test nào chạy', vi: 'File không có test nào (hoặc bộ lọc tag đã loại hết).', hint: 'Mỗi bài cần ít nhất một `test(...)`.' } });
    }
    result.passed = !result.loadErrors.length && testsOk && result.rules.every((r) => r.ok) && result.checks.every((c) => c.ok);
    result.log = logLines.join('\n');
    return finish(result.loadErrors.length ? 'load' : 'done');
  } finally {
    clearInterval(ticker);
    Object.assign(console, original);
    for (const c of run.contexts) await c.close().catch(() => {});
    run.backend.dispose();
    run.stage.tick();
    current = null;
  }
}

/** The in-browser runner has no Playwright trace; it keeps an honest action record under the same name. */
async function addTrace(run, info, t) {
  if (info.attachments.some((a) => a.name === 'trace')) return;
  const file = info.outputPath('trace.json');
  run.fs.writeFileSync(file, JSON.stringify({ note: 'Recorded by the in-browser runner: test steps and app events. Not a Playwright trace.zip.', test: t.title, status: info.status, steps: info._steps, events: run.events }, null, 2));
  info.attachments.push({ name: 'trace', contentType: 'application/json', path: file });
}

function toObjectUrl(run, a) {
  const bytes = a.body ?? (a.path && run.fs.existsSync(a.path) ? run.fs.readFileSync(a.path) : null);
  if (!bytes || typeof bytes === 'string') return undefined;
  return URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
}

function errorText(e) {
  if (!e) return 'Error';
  if (e.timedOut) return e.message;
  const name = e.name && !['Error', 'AssertionError'].includes(e.name) ? `${e.name}: ` : 'Error: ';
  return `${name}${e.message ?? e}`;
}

/** Run `body` under the test's timeout; the timeout can change while it runs (test.setTimeout). */
async function withTestTimeout(run, info, body) {
  const started = Date.now();
  let timer;
  const timeout = new Promise((_, reject) => {
    const check = () => {
      if (info.timeout > 0 && Date.now() - started > info.timeout) {
        run.aborted = true;
        reject(Object.assign(new Error(`Test timeout of ${info.timeout}ms exceeded.`), { timedOut: true }));
      } else timer = setTimeout(check, 100);
    };
    timer = setTimeout(check, 100);
  });
  try {
    await Promise.race([body(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

function makeTestInfo(run, t, tr, timeout, use) {
  const slug = [...t.suite.titlePath(), t.title].join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const outputDir = `${run.outputDir}/artifacts/${slug}`;
  const info = {
    title: t.title,
    titlePath: ['', t.file, ...t.suite.titlePath(), t.title],
    file: `/work/${t.file}`, line: t.location?.line ?? 0, column: t.location?.column ?? 0,
    project: { name: 'chromium', use, outputDir: `${run.outputDir}/artifacts`, testDir: '/work' },
    config: { workers: 1, projects: [{ name: 'chromium' }], rootDir: '/work' },
    timeout, expectedStatus: 'passed', status: undefined, retry: 0, repeatEachIndex: 0, workerIndex: 0, parallelIndex: 0,
    annotations: [...t.annotations], tags: t.tags, attachments: [], errors: [], outputDir,
    _steps: [], _stepStack: [],
    setTimeout(ms) { info.timeout = ms; },
    slow() { info.timeout *= 3; },
    skip(cond = true, reason) { if (cond) throw new SkipSignal(reason); },
    fixme(cond = true, reason) { if (cond) throw new SkipSignal(reason); },
    fail(cond = true) { if (cond) info.expectedStatus = 'failed'; },
    outputPath(...parts) { return [outputDir, ...parts].join('/').replace(/\/+/g, '/'); },
    snapshotPath(...parts) { return ['/work/__snapshots__', ...parts].join('/'); },
    async attach(name, options = {}) {
      info.attachments.push({ name, contentType: options.contentType ?? (options.path?.endsWith('.png') ? 'image/png' : 'application/octet-stream'), path: options.path, body: options.body });
    },
    get duration() { return 0; },
    get stdout() { return [tr.stdout]; },
    get stderr() { return []; },
    get error() { return info.errors[0]; },
  };
  return info;
}

export { ClosedError };
