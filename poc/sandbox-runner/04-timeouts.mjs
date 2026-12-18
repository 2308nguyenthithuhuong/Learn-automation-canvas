// Learner-level timeout, a runaway synchronous loop, and a sandbox that is never stopped.
import { runSpec, Sandbox, sdkCreds, readState, TAG, log, ledger } from './lib.mjs';

const hang = await runSpec('hang.spec.ts', { label: 'hang-test-timeout', testTimeout: 15_000 });
log('hang', { tests: hang.rec.tests, timings: hang.rec.timings, lines: hang.rec.lines?.slice(-3), error: hang.rec.error });

const loop = await runSpec('loop.spec.ts', { label: 'sync-infinite-loop', testTimeout: 15_000, infraTimeout: 40 });
log('loop', { tests: loop.rec.tests, exitCode: loop.rec.exitCode, timings: loop.rec.timings, lines: loop.rec.lines?.slice(-3), error: loop.rec.error });

// Orphan: never call stop(); the sandbox's own 60 s timeout must end it.
const { snapshotId } = readState();
const t0 = Date.now();
const orphan = await Sandbox.create({ ...sdkCreds(), source: { type: 'snapshot', snapshotId }, resources: { vcpus: 1 }, timeout: 60_000, persistent: false, networkPolicy: 'deny-all', tags: { ...TAG, role: 'orphan' } });
await orphan.runCommand({ cmd: 'bash', args: ['-c', 'sleep 600'], detached: true });
log('orphan created; polling status without stopping it…');
let status = 'unknown', observedAt = 0;
while (Date.now() - t0 < 150_000) {
  await new Promise((r) => setTimeout(r, 10_000));
  const s = await Sandbox.get({ ...sdkCreds(), name: orphan.name });
  status = String(s.status);
  log(`  +${Math.round((Date.now() - t0) / 1000)}s status=${status}`);
  if (!['running', 'pending', 'starting'].includes(status)) { observedAt = Date.now() - t0; break; }
}
ledger({ kind: 'orphan', sandbox: orphan.name, configuredTimeoutMs: 60_000, endedStatus: status, observedEndedAfterMs: observedAt || null });
log('orphan result', { status, observedEndedAfterMs: observedAt || 'still running at 150 s' });
if (!observedAt) await orphan.stop();
