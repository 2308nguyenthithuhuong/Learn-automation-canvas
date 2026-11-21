// Check the syntax handbook:   node scripts/syntax-check.mjs [A|B|C ...]
//  1. every command name used by an exercise (of the given categories) maps to at least one card;
//  2. every card id a map or a `related:` line names exists;
//  3. every card has id/title/cat/summary and the sections "Là gì" and "Cú pháp";
//  4. every runnable snippet (```ts try) runs without throwing (types stripped by TypeScript).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(import.meta.dirname, '..');
const ts = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'typescript'));
const cats = process.argv.slice(2).length ? process.argv.slice(2) : ['A', 'B', 'C'];
const problems = [];

const cards = new Map();
for (const f of fs.readdirSync(path.join(ROOT, 'syntax', 'cards')).filter((f) => f.endsWith('.md'))) {
  const text = fs.readFileSync(path.join(ROOT, 'syntax', 'cards', f), 'utf-8').replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) { problems.push(`${f}: no front matter`); continue; }
  const head = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]).filter(([k]) => k));
  if (head.id !== path.basename(f, '.md')) problems.push(`${f}: id "${head.id}" differs from the file name`);
  for (const k of ['title', 'cat', 'summary']) if (!head[k]) problems.push(`${f}: missing ${k}`);
  for (const s of ['## Là gì', '## Cú pháp']) if (!m[2].includes(s)) problems.push(`${f}: missing section "${s}"`);
  cards.set(head.id, { file: f, head, body: m[2] });
}

const map = {};
for (const f of fs.readdirSync(path.join(ROOT, 'syntax')).filter((f) => /^map\..*\.json$/.test(f))) {
  try { Object.assign(map, JSON.parse(fs.readFileSync(path.join(ROOT, 'syntax', f), 'utf-8'))); } catch (e) { problems.push(`${f}: invalid JSON (${e.message})`); }
}

// 1 + 2: coverage and ids
const exDir = path.join(ROOT, 'exercises');
const seen = new Set();
for (const mod of fs.readdirSync(exDir)) {
  if (!fs.statSync(path.join(exDir, mod)).isDirectory()) continue;
  for (const id of fs.readdirSync(path.join(exDir, mod))) {
    const f = path.join(exDir, mod, id, 'meta.json');
    if (!fs.existsSync(f)) continue;
    for (const c of JSON.parse(fs.readFileSync(f, 'utf-8')).commands ?? []) {
      if (!cats.includes(c.cat)) continue;
      const key = `${c.cat}|${c.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const ids = map[key] ?? map[c.name];
      if (!ids?.length) problems.push(`no card for command ${key} (first used in ${id})`);
      for (const cid of ids ?? []) if (!cards.has(cid)) problems.push(`command ${key} → missing card "${cid}"`);
    }
  }
}
for (const [id, c] of cards) for (const r of (c.head.related ?? '').split(',').map((s) => s.trim()).filter(Boolean)) if (!cards.has(r)) problems.push(`${c.file}: related "${r}" does not exist`);

// 4: runnable snippets
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
let ran = 0;
for (const [id, c] of cards) {
  if (!cats.includes(c.head.cat)) continue;
  for (const m of c.body.matchAll(/```(\w*)\s+try\s*\n([\s\S]*?)```/g)) {
    const out = ts.transpileModule(m[2], { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
    if (out.diagnostics?.length) { problems.push(`${c.file}: snippet has a syntax error: ${ts.flattenDiagnosticMessageText(out.diagnostics[0].messageText, ' ')}`); continue; }
    const js = out.outputText.replace(/^\s*export\s+(?=(const|let|function|class|async|enum)\b)/gm, '').replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, '');
    const quiet = { log() {}, info() {}, warn() {}, error() {}, table() {} };
    try {
      await Promise.race([new AsyncFunction('console', js)(quiet), new Promise((_, r) => setTimeout(() => r(new Error('timeout 5 s')), 5000))]);
      ran += 1;
    } catch (e) {
      problems.push(`${c.file}: snippet throws: ${e?.message ?? e}`);
    }
  }
}

console.log(`${cards.size} card(s), ${seen.size} command name(s) checked (${cats.join(', ')}), ${ran} snippet(s) ran.`);
for (const p of problems) console.log(`✘ ${p}`);
console.log(problems.length ? `${problems.length} problem(s).` : '0 problem(s).');
process.exit(problems.length ? 1 : 0);
