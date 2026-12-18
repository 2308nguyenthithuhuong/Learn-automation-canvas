// Shared PoC helpers. Credentials are read from the file in LAC_SETTINGS_FILE at runtime and never printed:
//   env.VERCEL_TOKEN          team-scoped token — used ONLY by 00-preflight.mjs (team-level steps)
//   env.VERCEL_PROJECT_TOKEN  project-scoped token (lac-runner-poc) — the ONLY token any sandbox code uses
// There is deliberately no fallback from the project token to the team token.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sandbox, Snapshot, APIError } from '@vercel/sandbox';

export const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const TAG = { app: 'lac-poc' };
export const BASE = '/vercel/sandbox/lac'; // confirmed by 01-build-snapshot (prints pwd); overridden by state.json
// Path to the local JSON file holding the tokens under "env" (never committed). Required.
export const SETTINGS = process.env.LAC_SETTINGS_FILE ?? (() => { throw new Error('Set LAC_SETTINGS_FILE to the local settings JSON that holds the Vercel tokens'); })();
const STATE = path.join(ROOT, 'state.json');
const LEDGER = path.join(ROOT, 'ledger.jsonl');

const secrets = new Set();
const remember = (value) => { if (value) secrets.add(value); return value; };
function settingsEnv() { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')).env ?? {}; }

export function creds() {
  const env = settingsEnv();
  const state = readState();
  return {
    teamToken: remember(env.VERCEL_TOKEN),
    projectToken: remember(env.VERCEL_PROJECT_TOKEN),
    teamId: env.VERCEL_TEAM_ID || state.teamId,
    projectId: env.VERCEL_PROJECT_ID || state.projectId,
    projectName: env.VERCEL_PROJECT || state.projectName,
  };
}
/** Register a secret obtained at runtime (e.g. a freshly minted token) so it is redacted everywhere. */
export const registerSecret = remember;

/** Remove every known token from any text before it is printed or stored. */
export const redact = (text) => { let s = String(text); for (const v of secrets) s = s.split(v).join('[REDACTED]'); return s; };
export const log = (...parts) => console.log(redact(parts.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ')));

export function readState() { return fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {}; }
export function writeState(patch) { fs.writeFileSync(STATE, redact(JSON.stringify({ ...readState(), ...patch }, null, 2))); }
export function ledger(entry) { fs.appendFileSync(LEDGER, redact(JSON.stringify({ at: new Date().toISOString(), ...entry })) + '\n'); }

/** Vercel REST call with an explicitly chosen token: 'team' (preflight only) or 'project'. */
export async function vercelApi(method, url, body, which = 'team') {
  const c = creds();
  const token = which === 'project' ? c.projectToken : c.teamToken;
  if (!token) throw new Error(`no ${which} token in settings.json`);
  const sep = url.includes('?') ? '&' : '?';
  const full = `https://api.vercel.com${url}${c.teamId && !url.includes('teamId=') ? `${sep}teamId=${c.teamId}` : ''}`;
  const res = await fetch(full, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json; try { json = JSON.parse(redact(text)); } catch { json = { raw: redact(text).slice(0, 300) }; }
  return { status: res.status, json };
}

/** Credentials for every Sandbox/Snapshot SDK call: the PROJECT token only. No fallback. */
export function sdkCreds() {
  const { projectToken, teamId, projectId } = creds();
  if (!projectToken) throw new Error('VERCEL_PROJECT_TOKEN missing — sandbox operations never fall back to the team token');
  if (!teamId || !projectId) throw new Error('teamId/projectId unknown: run 00-preflight.mjs first');
  return { token: projectToken, teamId, projectId };
}

export function describeError(e) {
  if (e instanceof APIError) return { kind: 'APIError', status: e.response?.status, message: redact(e.message).slice(0, 300), json: e.json ? JSON.parse(redact(JSON.stringify(e.json))) : undefined };
  return { kind: e?.name ?? 'Error', message: redact(e?.message ?? e).slice(0, 300) };
}

/** Count this PoC's sandboxes that are currently running (Sandbox.list has no status filter). */
export async function runningCount() {
  const result = await Sandbox.list({ ...sdkCreds(), tags: TAG, limit: 50 });
  let n = 0;
  for await (const s of result) if (['running', 'pending', 'starting'].includes(String(s.status))) n += 1;
  return n;
}

/**
 * One learner run, measured end to end: create from the base snapshot (deny-all, non-persistent,
 * 1 vCPU), write the spec, run, stream progress, read the report, stop. Returns timings + metering.
 */
export async function runSpec(specFile, { label = specFile, testTimeout = 20_000, infraTimeout = 45, sandboxTimeout = 90_000, video = 'off', signal, onLine, stop = true } = {}) {
  const state = readState();
  if (!state.snapshotId) throw new Error('no base snapshot: run 01-build-snapshot.mjs first');
  const base = state.base ?? BASE;
  const spec = fs.readFileSync(path.join(ROOT, 'specs', specFile), 'utf8');
  const t = { start: Date.now() };
  const rec = { kind: 'run', label, spec: specFile, video };
  let sandbox;
  try {
    sandbox = await Sandbox.create({
      ...sdkCreds(),
      source: { type: 'snapshot', snapshotId: state.snapshotId },
      resources: { vcpus: 1 },
      timeout: sandboxTimeout,
      persistent: false,
      networkPolicy: 'deny-all',
      tags: TAG,
      signal,
    });
    t.created = Date.now();
    rec.sandbox = sandbox.name;
    await sandbox.writeFiles([{ path: `${base}/tests/exercise.spec.ts`, content: Buffer.from(spec) }], { signal });
    t.written = Date.now();
    const cmd = await sandbox.runCommand({ cmd: 'bash', args: [`${base}/run.sh`], env: { TEST_TIMEOUT: String(testTimeout), INFRA_TIMEOUT: String(infraTimeout), VIDEO: video }, detached: true, signal });
    const lines = [];
    let buffer = '';
    for await (const chunk of cmd.logs({ signal })) {
      buffer += chunk.data;
      let i;
      while ((i = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, i); buffer = buffer.slice(i + 1);
        const stamped = { ms: Date.now() - t.start, line };
        lines.push(stamped);
        if (!t.firstEvent && line.startsWith('@@TEST_BEGIN')) t.firstEvent = Date.now();
        onLine?.(stamped);
      }
    }
    const done = await cmd.wait({ signal });
    t.ran = Date.now();
    const report = await sandbox.readFileToBuffer({ path: `${base}/out/report.json` }, { signal });
    const shotList = await sandbox.runCommand({ cmd: 'bash', args: ['-c', `find ${base}/out/artifacts -name '*.png' -o -name '*.webm' | head -5`], signal });
    const files = (await shotList.stdout()).split('\n').filter(Boolean);
    let artifactBytes = 0;
    for (const f of files) artifactBytes += (await sandbox.readFileToBuffer({ path: f }, { signal }))?.length ?? 0;
    t.read = Date.now();
    const cpu = lines.map((l) => l.line).find((l) => l.startsWith('@@CPU'));
    const exit = lines.map((l) => l.line).find((l) => l.startsWith('@@EXIT'));
    const testEnd = lines.map((l) => l.line).filter((l) => l.startsWith('@@TEST_END'));
    Object.assign(rec, {
      exitCode: exit ? Number(exit.split(' ')[1]) : null,
      commandExit: done.exitCode,
      tests: testEnd.map((l) => l.split(' ').slice(2, 4).join(' ')),
      reportBytes: report?.length ?? 0,
      artifacts: files.map((f) => path.basename(f)),
      artifactBytes,
      inSandboxCpu: cpu ? Object.fromEntries(cpu.replace('@@CPU ', '').split(' ').map((kv) => kv.split('=')).map(([k, v]) => [k, Number(v)])) : null,
      streamedLines: lines.length,
    });
    rec.lines = lines.filter((l) => l.line.startsWith('@@')).map((l) => `${l.ms}ms ${l.line}`.slice(0, 260));
  } catch (e) {
    rec.error = describeError(e);
  } finally {
    if (sandbox && stop) {
      const s0 = Date.now();
      try {
        const final = await sandbox.stop();
        t.stopped = Date.now();
        rec.stopMs = t.stopped - s0;
        rec.metering = { activeCpuMs: final.activeCpuUsageMs ?? final.activeCpuDurationMs, networkTransfer: final.networkTransfer, memoryMb: final.memory, vcpus: final.vcpus, durationMs: final.duration, status: final.status, snapshotOnStop: final.snapshot?.id ?? null };
        rec.stopKeys = Object.keys(final);
      } catch (e) { rec.stopError = describeError(e); }
    }
  }
  rec.timings = {
    createMs: t.created && t.created - t.start,
    writeMs: t.written && t.written - t.created,
    toFirstTestEventMs: t.firstEvent && t.firstEvent - t.start,
    runMs: t.ran && t.ran - t.written,
    readMs: t.read && t.read - t.ran,
    runToResultMs: (t.read ?? Date.now()) - t.start,
    totalWithStopMs: (t.stopped ?? Date.now()) - t.start,
  };
  ledger(rec);
  return { rec, sandbox };
}

export { Sandbox, Snapshot, APIError };
