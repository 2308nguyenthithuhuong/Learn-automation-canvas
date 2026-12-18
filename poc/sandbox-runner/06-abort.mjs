// The learner closes the tab mid-run: the request is aborted and the sandbox must stop quickly.
import { runSpec, Sandbox, sdkCreds, log, ledger } from './lib.mjs';

const controller = new AbortController();
let abortedAt = 0;
const p = runSpec('hang.spec.ts', { label: 'abort-mid-run', testTimeout: 60_000, signal: controller.signal, stop: false, onLine: ({ line }) => {
  if (!abortedAt && line.startsWith('@@TEST_BEGIN')) setTimeout(() => { abortedAt = Date.now(); controller.abort(); }, 3000);
} });
const { rec, sandbox } = await p;
// What the production Function does on abort: stop the sandbox immediately.
const s0 = Date.now();
const final = await sandbox.stop();
const stopMs = Date.now() - s0;
const after = await Sandbox.get({ ...sdkCreds(), name: sandbox.name });
const result = { abortError: rec.error?.message?.slice(0, 120), stopCallMs: stopMs, statusAfter: String(after.status), activeCpuMs: final.activeCpuUsageMs ?? final.activeCpuDurationMs };
ledger({ kind: 'abort', sandbox: sandbox.name, ...result });
log('abort result', result);
