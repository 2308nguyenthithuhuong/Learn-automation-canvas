// Just enough of Node's fs / path / os for the practice kit and the exercises, in memory.
// Files live for one run: a spec that writes a file can read it back in a later test of the same run.
import { currentRun } from './runtime.js';

const enc = new TextEncoder();
const dec = new TextDecoder();

/** A Uint8Array that prints as text, like a Buffer does in `JSON.parse(fs.readFileSync(f))`. */
export class Bytes extends Uint8Array {
  toString(encoding) { return encoding === 'base64' ? btoa(String.fromCharCode(...this)) : dec.decode(this); }
  toJSON() { return { type: 'Buffer', data: [...this] }; }
}

// ---------- path (posix) ----------
const normalizeParts = (parts) => {
  const out = [];
  for (const p of parts) { if (!p || p === '.') continue; if (p === '..') out.pop(); else out.push(p); }
  return out;
};
export const path = {
  sep: '/', delimiter: ':',
  join: (...p) => { const j = p.filter((x) => x !== '').join('/'); const abs = j.startsWith('/'); const n = normalizeParts(j.split('/')).join('/'); return (abs ? '/' : '') + n || (abs ? '/' : '.'); },
  resolve: (...p) => { let r = ''; for (const s of p) r = s.startsWith('/') ? s : `${r || '/work'}/${s}`; return '/' + normalizeParts((r || '/work').split('/')).join('/'); },
  normalize: (p) => path.join(p),
  dirname: (p) => { const i = p.replace(/\/+$/, '').lastIndexOf('/'); return i <= 0 ? (p.startsWith('/') ? '/' : '.') : p.slice(0, i); },
  basename: (p, ext) => { const b = p.replace(/\/+$/, '').split('/').pop() ?? ''; return ext && b.endsWith(ext) ? b.slice(0, -ext.length) : b; },
  extname: (p) => { const b = path.basename(p); const i = b.lastIndexOf('.'); return i > 0 ? b.slice(i) : ''; },
  relative: (from, to) => { const a = path.resolve(from).split('/').filter(Boolean), b = path.resolve(to).split('/').filter(Boolean); let i = 0; while (i < a.length && a[i] === b[i]) i++; return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/'); },
  isAbsolute: (p) => p.startsWith('/'),
  parse: (p) => ({ root: p.startsWith('/') ? '/' : '', dir: path.dirname(p), base: path.basename(p), ext: path.extname(p), name: path.basename(p, path.extname(p)) }),
  format: (o) => path.join(o.dir ?? '', o.base ?? `${o.name ?? ''}${o.ext ?? ''}`),
};
path.posix = path;

// ---------- os ----------
export const os = { tmpdir: () => '/tmp', homedir: () => '/home/learner', EOL: '\n', platform: () => 'linux', type: () => 'Linux', hostname: () => 'in-browser', cpus: () => [{}], arch: () => 'x64' };

// ---------- fs ----------
const enoent = (op, p) => Object.assign(new Error(`ENOENT: no such file or directory, ${op} '${p}'`), { code: 'ENOENT', errno: -2, syscall: op, path: p });

export class MemoryFs {
  constructor() { this.files = new Map(); this.dirs = new Set(['/', '/tmp', '/work', '/run-output']); }
  _p(p) { return path.resolve(String(p)); }
  _mkdirs(p) { let d = path.dirname(p); while (d && d !== '/' && !this.dirs.has(d)) { this.dirs.add(d); d = path.dirname(d); } }
  existsSync(p) { p = this._p(p); return this.files.has(p) || this.dirs.has(p); }
  readFileSync(p, options) {
    const f = this._p(p);
    if (!this.files.has(f)) throw enoent('open', f);
    const data = this.files.get(f);
    const encoding = typeof options === 'string' ? options : options?.encoding;
    return encoding ? dec.decode(data) : Bytes.from(data);
  }
  writeFileSync(p, data) {
    const f = this._p(p);
    this._mkdirs(f);
    this.files.set(f, typeof data === 'string' ? enc.encode(data) : data instanceof Uint8Array ? new Uint8Array(data) : enc.encode(String(data)));
  }
  appendFileSync(p, data) {
    const f = this._p(p);
    const before = this.files.get(f) ?? new Uint8Array();
    const add = typeof data === 'string' ? enc.encode(data) : data;
    const merged = new Uint8Array(before.length + add.length); merged.set(before); merged.set(add, before.length);
    this._mkdirs(f); this.files.set(f, merged);
  }
  mkdirSync(p) { p = this._p(p); this._mkdirs(p + '/x'); this.dirs.add(p); return p; }
  mkdtempSync(prefix) { const p = this._p(`${prefix}${Math.random().toString(36).slice(2, 8)}`); this.mkdirSync(p); return p; }
  rmSync(p, o = {}) {
    p = this._p(p);
    let found = this.files.delete(p);
    if (this.dirs.has(p)) { found = true; this.dirs.delete(p); for (const k of [...this.files.keys()]) if (k.startsWith(p + '/')) this.files.delete(k); for (const d of [...this.dirs]) if (d.startsWith(p + '/')) this.dirs.delete(d); }
    if (!found && !o.force) throw enoent('rm', p);
  }
  unlinkSync(p) { p = this._p(p); if (!this.files.delete(p)) throw enoent('unlink', p); }
  rmdirSync(p, o) { this.rmSync(p, { ...o, force: true }); }
  renameSync(a, b) { const d = this.readFileSync(a); this.unlinkSync(a); this.writeFileSync(b, d); }
  copyFileSync(a, b) { this.writeFileSync(b, this.readFileSync(a)); }
  readdirSync(p) {
    p = this._p(p);
    if (!this.dirs.has(p)) throw enoent('scandir', p);
    const names = new Set();
    for (const k of [...this.files.keys(), ...this.dirs]) if (k.startsWith(p === '/' ? '/' : p + '/') && k !== p) names.add(k.slice(p === '/' ? 1 : p.length + 1).split('/')[0]);
    return [...names].sort();
  }
  statSync(p) {
    const f = this._p(p);
    if (this.files.has(f)) return { isFile: () => true, isDirectory: () => false, size: this.files.get(f).length, mtime: new Date(), mtimeMs: Date.now() };
    if (this.dirs.has(f)) return { isFile: () => false, isDirectory: () => true, size: 0, mtime: new Date(), mtimeMs: Date.now() };
    throw enoent('stat', f);
  }
  accessSync(p) { if (!this.existsSync(p)) throw enoent('access', this._p(p)); }
}

const live = () => {
  const run = currentRun();
  if (!run) throw new Error('fs is only available while a test runs');
  return run.fs;
};
const METHODS = ['existsSync', 'readFileSync', 'writeFileSync', 'appendFileSync', 'mkdirSync', 'mkdtempSync', 'rmSync', 'unlinkSync', 'rmdirSync', 'renameSync', 'copyFileSync', 'readdirSync', 'statSync', 'accessSync'];
export const fs = Object.fromEntries(METHODS.map((m) => [m, (...a) => live()[m](...a)]));
export const fsPromises = Object.fromEntries(METHODS.filter((m) => m !== 'existsSync').map((m) => [m.replace(/Sync$/, ''), async (...a) => live()[m](...a)]));
fs.promises = fsPromises;
fs.constants = { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 };
