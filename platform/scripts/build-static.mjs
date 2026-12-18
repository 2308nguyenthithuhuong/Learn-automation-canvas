// Build the static demo (for Vercel or any static host) into platform/dist/:
//   /            the learning UI in static mode (lessons, editor saved to localStorage, quizzes)
//   /app/        Mini Ops, the mock application, served under a base path
//   /data/       catalog.json + ex/<id>.json, generated from exercises/
// Reference solutions ship too (they are public in the repo anyway); the UI opens them after a
// pass or 5 failed runs, as the local platform does.
// Plain Node, no dependencies:  node platform/scripts/build-static.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : undefined);
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'web'), DIST, { recursive: true });
fs.cpSync(path.join(ROOT, 'mocks'), path.join(DIST, '_mock'), { recursive: true });

// The learning UI, switched to static mode before its module script runs.
const ui = read(path.join(DIST, 'index.html')).replace(
  '<script type="module" src="/app.js"></script>',
  '<script>window.LAC_STATIC = true;</script>\n    <script type="module" src="/app.js"></script>',
);
write(path.join(DIST, 'index.html'), ui);

// Mini Ops under /app; the scenario comes from the URL query (?entry=grid&rows=1 …).
const mock = read(path.join(ROOT, 'mocks', 'index.html')).replace(
  '<!--SCENARIO-->',
  // Inside the in-browser runner (an iframe of the learning UI), the runner attaches to every
  // document before the app's modules run: scenario, storage, console and network events.
  "<script>window.__MOCK_BASE__ = '/app'; window.__SCENARIO__ = {}; try { if (window.frameElement && window.parent.__LAC_HOOK__) window.parent.__LAC_HOOK__.attach(window); } catch (e) {}</script>",
);
write(path.join(DIST, 'app', 'index.html'), mock);
fs.rmSync(path.join(DIST, '_mock', 'index.html'));

// Feature backends for the in-page backend of the static demo (client.js imports this list).
const featureDir = path.join(ROOT, 'mocks', 'backend');
const features = fs.existsSync(featureDir) ? fs.readdirSync(featureDir).filter((f) => f.endsWith('.js') && f !== 'index.js').sort() : [];
write(path.join(DIST, '_mock', 'backend', 'index.js'), features.map((f) => `import './${f}';`).join('\n') + '\n');

// The TypeScript compiler, loaded by the page on the first in-browser run (category A).
// Needs the platform's dependencies installed (`pnpm install` in platform/ — vercel.json does it).
// Without them the demo still builds; only the in-browser runs of category A are unavailable.
fs.mkdirSync(path.join(DIST, 'vendor'), { recursive: true });
const tsCompiler = path.join(ROOT, 'node_modules', 'typescript', 'lib', 'typescript.js');
if (fs.existsSync(tsCompiler)) fs.copyFileSync(tsCompiler, path.join(DIST, 'vendor', 'typescript.js'));
else console.warn(`[build-static] WARNING: ${path.relative(ROOT, tsCompiler)} not found — run \`pnpm install\` in platform/. Category A cannot run in the browser in this build.`);

// The syntax handbook: cards (syntax/cards/*.md) and command → card maps (syntax/map.*.json).
const SYNTAX = path.join(ROOT, 'syntax');
const parseCard = (file) => {
  const text = read(file).replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  const head = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]).filter(([k]) => k));
  const id = head.id || path.basename(file, '.md');
  return { id, title: head.title ?? id, cat: head.cat ?? '', summary: head.summary ?? '', related: (head.related ?? '').split(',').map((s) => s.trim()).filter(Boolean), md: m[2].trim() };
};
const cards = new Map();
if (fs.existsSync(path.join(SYNTAX, 'cards'))) for (const f of fs.readdirSync(path.join(SYNTAX, 'cards')).filter((f) => f.endsWith('.md')).sort()) { const c = parseCard(path.join(SYNTAX, 'cards', f)); if (c) cards.set(c.id, c); }
const syntaxMap = {};
if (fs.existsSync(SYNTAX)) for (const f of fs.readdirSync(SYNTAX).filter((f) => /^map\..*\.json$/.test(f)).sort()) Object.assign(syntaxMap, JSON.parse(read(path.join(SYNTAX, f))));
const cardsFor = (commands = []) => {
  const ids = [];
  for (const c of commands) for (const id of syntaxMap[`${c.cat}|${c.name}`] ?? syntaxMap[c.name] ?? []) if (!ids.includes(id)) ids.push(id);
  return ids.map((id) => cards.get(id)).filter(Boolean);
};
write(path.join(DIST, 'data', 'syntax', 'index.json'), JSON.stringify([...cards.values()].map(({ md, ...rest }) => rest).sort((a, b) => a.cat.localeCompare(b.cat) || a.title.localeCompare(b.title))));
for (const c of cards.values()) write(path.join(DIST, 'data', 'syntax', `${c.id}.json`), JSON.stringify(c));

// Exercise data.
const EXERCISES = path.join(ROOT, 'exercises');
const modules = JSON.parse(read(path.join(EXERCISES, 'modules.json')));
let count = 0;
const catalog = modules.map((m) => {
  const dir = path.join(EXERCISES, m.id);
  const ids = fs.existsSync(dir) ? fs.readdirSync(dir).filter((id) => fs.existsSync(path.join(dir, id, 'meta.json'))).sort() : [];
  const exercises = ids.map((id) => {
    const folder = path.join(dir, id);
    const meta = JSON.parse(read(path.join(folder, 'meta.json')));
    write(path.join(DIST, 'data', 'ex', `${id}.json`), JSON.stringify({
      id: meta.id,
      module: meta.module,
      kind: meta.kind,
      title: meta.title,
      summary: meta.summary,
      commands: meta.commands,
      syntax: cardsFor(meta.commands),
      file: meta.file,
      scenario: meta.scenario ?? {},
      lesson: read(path.join(folder, 'lesson.md')) ?? '',
      code: read(path.join(folder, 'starter.ts')) ?? '',
      solution: read(path.join(folder, 'solution.ts')),
      visibleSpec: read(path.join(folder, 'visible.spec.ts')),
      // Every exercise runs inside the page in the demo, so it needs its hidden tests too
      // (category A also needs the sandbox module).
      hiddenSpec: read(path.join(folder, 'hidden.spec.ts')),
      sandbox: meta.file === 'work.ts' && /sandbox/.test([read(path.join(folder, 'starter.ts')), read(path.join(folder, 'visible.spec.ts')), read(path.join(folder, 'hidden.spec.ts'))].join(' ')) ? read(path.join(ROOT, 'practice-kit', 'kit', 'utils', 'sandbox.ts')) : undefined,
      checksRaw: meta.checks ?? [],
      grep: meta.grep,
      timeoutMs: meta.timeoutMs,
      ignoreTestOutcome: meta.ignoreTestOutcome,
      use: meta.use,
      rules: meta.rules ?? {},
      checks: (meta.checks ?? []).map((c) => c.vi),
      quiz: meta.quiz ?? [],
      consecutive: meta.consecutive ?? 1,
    }));
    count += 1;
    return { id: meta.id, title: meta.title, kind: meta.kind, needed: meta.consecutive ?? 1 };
  });
  return { id: m.id, category: m.category, title: m.title, goal: m.goal, exercises };
});
write(path.join(DIST, 'data', 'catalog.json'), JSON.stringify(catalog));

// The practice kit (@fixtures, @utils/*, @env), linked into Playwright exercises by the in-browser runner.
const KIT = path.join(ROOT, 'practice-kit', 'kit');
const kit = {};
const walk = (dir, rel) => {
  for (const f of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) walk(full, `${rel}/${f}`);
    else if (f.endsWith('.ts')) kit[`${rel}/${f}`] = read(full);
  }
};
walk(KIT, 'kit');
write(path.join(DIST, 'data', 'kit.json'), JSON.stringify(kit));

console.log(`[build-static] ${count} exercises, ${modules.length} modules -> ${path.relative(process.cwd(), DIST) || DIST}`);
