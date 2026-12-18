// 12 learners press Run at once. Our cap is 8 running sandboxes; the rest wait and retry.
// Part B (separate flag): create 11 at once with NO cap to observe Vercel's own limit and error.
import { runSpec, runningCount, Sandbox, sdkCreds, readState, TAG, log, ledger, describeError } from './lib.mjs';

const CAP = 8;
if (!process.argv.includes('--raw-limit')) {
  const t0 = Date.now();
  let inFlight = 0; // local guard too: Sandbox.list can lag behind creates
  const jobs = Array.from({ length: 12 }, (_, i) => (async () => {
    const asked = Date.now();
    let retries = 0;
    for (;;) {
      if (inFlight < CAP && (await runningCount()) < CAP) break;
      retries += 1;
      await new Promise((r) => setTimeout(r, 2000 + Math.random() * 1000));
    }
    inFlight += 1;
    const waited = Date.now() - asked;
    try {
      const { rec } = await runSpec('canvas.spec.ts', { label: `concurrent-${i + 1}` });
      return { job: i + 1, waitedMs: waited, retries, ok: !rec.error && rec.tests?.[0]?.startsWith('passed'), runToResultMs: rec.timings.runToResultMs, createMs: rec.timings.createMs, error: rec.error };
    } finally { inFlight -= 1; }
  })());
  const results = await Promise.all(jobs);
  const wall = Date.now() - t0;
  ledger({ kind: 'concurrency', cap: CAP, jobs: results, wallMs: wall });
  log('concurrency results', { wallMs: wall, results });
  log('running after all jobs:', await runningCount());
} else {
  const { snapshotId } = readState();
  const attempts = await Promise.allSettled(Array.from({ length: 11 }, () => Sandbox.create({ ...sdkCreds(), source: { type: 'snapshot', snapshotId }, resources: { vcpus: 1 }, timeout: 60_000, persistent: false, networkPolicy: 'deny-all', tags: { ...TAG, role: 'raw-limit' } })));
  const ok = attempts.filter((a) => a.status === 'fulfilled').map((a) => a.value);
  const failed = attempts.filter((a) => a.status === 'rejected').map((a) => describeError(a.reason));
  log('raw limit:', { created: ok.length, failed });
  ledger({ kind: 'raw-limit', created: ok.length, failed });
  await Promise.all(ok.map((s) => s.stop().catch(() => {})));
  log('stopped all raw-limit sandboxes; running now:', await runningCount());
}
