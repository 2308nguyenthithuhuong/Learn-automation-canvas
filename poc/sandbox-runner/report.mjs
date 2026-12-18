// Turn the ledger into the measured numbers for the PoC report (writes report-data.json + prints a summary).
import fs from 'node:fs';
import { ROOT } from './lib.mjs';

const entries = fs.readFileSync(`${ROOT}/ledger.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const metering = Object.fromEntries((entries.filter((e) => e.kind === 'metering').at(-1)?.rows ?? []).map((r) => [r.name, r]));
const runs = entries.filter((e) => e.kind === 'run' && !e.error);
const pct = (xs, p) => { const s = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))] : null; };
const stat = (xs) => ({ n: xs.filter((x) => typeof x === 'number').length, min: pct(xs, 0), p50: pct(xs, 50), p95: pct(xs, 95), max: pct(xs, 100) });
const group = (filter) => {
  const rs = runs.filter(filter);
  const m = rs.map((r) => metering[r.sandbox] ?? {});
  return {
    runs: rs.length,
    runToResultMs: stat(rs.map((r) => r.timings.runToResultMs)),
    createMs: stat(rs.map((r) => r.timings.createMs)),
    toFirstTestEventMs: stat(rs.map((r) => r.timings.toFirstTestEventMs)),
    activeCpuMs: stat(m.map((x) => x.activeCpuMs)),
    inSandboxCpuSec: stat(rs.map((r) => r.inSandboxCpu ? r.inSandboxCpu.user + r.inSandboxCpu.sys : null)),
    sandboxDurationMs: stat(m.map((x) => x.durationMs)),
    egressBytes: stat(m.map((x) => x.egress)),
    ingressBytes: stat(m.map((x) => x.ingress)),
    artifactBytes: stat(rs.map((r) => r.artifactBytes)),
  };
};
const all = group(() => true);
const HOBBY = { cpuHours: 5, memGbH: 420, creations: 5000, transferGb: 20 };
const cpuP50 = all.activeCpuMs.p50, durP50 = all.sandboxDurationMs.p50, xferP50 = (all.egressBytes.p50 ?? 0) + (all.ingressBytes.p50 ?? 0);
const memGbHPerRun = durP50 ? 2 * Math.max(60_000, Math.ceil(durP50 / 60_000) * 60_000) / 3_600_000 : null;
const capacity = {
  byCpu: cpuP50 ? Math.floor((HOBBY.cpuHours * 3_600_000) / cpuP50) : null,
  byMemory: memGbHPerRun ? Math.floor(HOBBY.memGbH / memGbHPerRun) : null,
  byCreations: HOBBY.creations,
  byTransfer: xferP50 ? Math.floor((HOBBY.transferGb * 1e9) / xferP50) : null,
};
capacity.monthlyRunsFree = Math.min(...Object.values(capacity).filter((x) => typeof x === 'number'));
const data = {
  creationsUsedByPoc: entries.filter((e) => e.sandbox || e.kind === 'snapshot-build').length,
  snapshot: entries.filter((e) => e.kind === 'snapshot-build').at(-1),
  security: entries.filter((e) => e.kind === 'security').map(({ probe, ...rest }) => rest),
  all, canvas: group((r) => r.spec === 'canvas.spec.ts' && r.video === 'off' && !r.label.startsWith('concurrent')),
  video: group((r) => r.video === 'on'), ws: group((r) => r.spec === 'ws.spec.ts'), failing: group((r) => r.spec === 'fail.spec.ts'),
  timeouts: runs.filter((r) => /hang|loop/.test(r.label)).map((r) => ({ label: r.label, tests: r.tests, exitCode: r.exitCode, runToResultMs: r.timings.runToResultMs })),
  orphan: entries.filter((e) => e.kind === 'orphan'), abort: entries.filter((e) => e.kind === 'abort'),
  concurrency: entries.filter((e) => e.kind === 'concurrency').at(-1), rawLimit: entries.filter((e) => e.kind === 'raw-limit').at(-1),
  persistence: entries.filter((e) => e.kind === 'persistence-check').at(-1),
  memGbHPerRun, capacity,
  failedRuns: entries.filter((e) => e.kind === 'run' && e.error).map((e) => ({ label: e.label, error: e.error })),
};
fs.writeFileSync(`${ROOT}/report-data.json`, JSON.stringify(data, null, 2));
console.log(JSON.stringify(data, null, 1).slice(0, 12000));
