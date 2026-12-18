// End-to-end check of the in-browser runner, with real Playwright driving real Chromium:
// serves platform/dist, opens the learning UI and, for every exercise, runs the reference solution
// (must PASS) and the starter (must NOT pass) through the same runner learners use.
//   node platform/scripts/browser-run-check.mjs [--only B3-05,C1-01] [--cat B,C] [--jobs 4] [--no-starter]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const only = opt('only', '')?.split(',').filter(Boolean);
const cats = opt('cat', 'A,B,C').split(',');
const jobs = Number(opt('jobs', '4'));
const starters = !args.includes('--no-starter');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/app/') || p === '/app') p = '/app/index.html';
  let file = path.join(DIST, p);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const catalog = JSON.parse(fs.readFileSync(path.join(DIST, 'data', 'catalog.json'), 'utf-8'));
const ids = catalog.flatMap((m) => m.exercises.map((e) => e.id)).filter((id) => cats.includes(id[0]) && (!only?.length || only.includes(id)));
const queue = [];
for (const id of ids) {
  const ex = JSON.parse(fs.readFileSync(path.join(DIST, 'data', 'ex', `${id}.json`), 'utf-8'));
  if (ex.kind === 'Q') continue;
  if (ex.solution) queue.push({ id, which: 'solution', code: ex.solution, want: true });
  // A starter marked `@starter-passes` is complete on purpose (the learner runs it and reads the report).
  if (starters) queue.push({ id, which: 'starter', code: ex.code, want: /@starter-passes/.test(ex.code) });
}

const browser = await chromium.launch();
const results = [];
const summarize = (r) => {
  if (!r) return 'no result';
  const bits = [];
  for (const c of r.compile ?? []) bits.push(`compile L${c.line}: ${c.message}`);
  for (const l of r.loadErrors ?? []) bits.push(`load: ${l.message.split('\n')[0]}`);
  for (const t of r.tests ?? []) if (t.status !== 'passed') bits.push(`${t.status} "${t.title}": ${(t.error?.message ?? '').split('\n').slice(0, 3).join(' | ')}`);
  for (const x of r.rules ?? []) if (!x.ok) bits.push(`rule: ${x.vi}`);
  for (const x of r.checks ?? []) if (!x.ok) bits.push(`check: ${x.vi} ${x.detail ?? ''}`);
  return bits.join('\n      ');
};

async function freshPage(old) {
  await old?.context().close().catch(() => {});
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => process.stderr.write(`[pageerror] ${e.message}\n`));
  await page.goto(`${base}/#/`);
  await page.waitForFunction(() => typeof window.__lacSelfTest === 'function');
  return page;
}

async function worker() {
  let page = await freshPage();
  while (queue.length) {
    const job = queue.shift();
    const t0 = Date.now();
    let r, err;
    try {
      r = await Promise.race([
        page.evaluate(([id, code]) => window.__lacSelfTest(id, code), [job.id, job.code]),
        new Promise((_, rej) => setTimeout(() => rej(new Error('check timed out after 180 s')), 180_000)),
      ]);
    } catch (e) { err = e; }
    const ok = !err && r && r.passed === job.want;
    const line = `${ok ? 'ok  ' : 'FAIL'} ${job.id} ${job.which.padEnd(8)} ${((Date.now() - t0) / 1000).toFixed(1)}s`;
    console.log(ok ? line : `${line}\n      ${err ? err.message.split('\n')[0] : summarize(r)}`);
    results.push({ ...job, ok, passed: r?.passed, error: err?.message, detail: ok ? undefined : summarize(r), code: undefined });
    if (err) page = await freshPage(page);
  }
  await page.context().close();
}
await Promise.all(Array.from({ length: jobs }, worker));
await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(ROOT, 'browser-run-report.json'), JSON.stringify({ at: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} as expected · solutions failing: ${failed.filter((f) => f.which === 'solution').length} · starters passing: ${failed.filter((f) => f.which === 'starter').length}`);
process.exitCode = failed.length ? 1 : 0;
