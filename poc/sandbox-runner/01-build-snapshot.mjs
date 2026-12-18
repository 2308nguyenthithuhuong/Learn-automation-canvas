// Build the base snapshot: Playwright + Chromium headless shell + the PoC app and runner.
// Internet is allowed only here (to install packages); every learner run is deny-all.
import fs from 'node:fs';
import path from 'node:path';
import { Sandbox, Snapshot, sdkCreds, TAG, ROOT, log, ledger, writeState, readState, describeError } from './lib.mjs';

const PW = '1.66.1';
const t0 = Date.now();
const sb = await Sandbox.create({ ...sdkCreds(), resources: { vcpus: 2 }, timeout: 25 * 60_000, persistent: false, networkPolicy: 'allow-all', tags: { ...TAG, role: 'builder' } });
log('builder sandbox created in', Date.now() - t0, 'ms');
const sh = async (script, { sudo = false, cwd } = {}) => {
  const r = await sb.runCommand({ cmd: 'bash', args: ['-lc', script], sudo, cwd });
  const out = (await r.output('both')).trim();
  log(`$ ${script.slice(0, 90)} → exit ${r.exitCode} (${r.durationMs ?? '?'} ms)\n${out.split('\n').slice(-8).join('\n')}`);
  if (r.exitCode !== 0) throw new Error(`command failed: ${script}`);
  return out;
};
let snapshotId;
try {
  const info = await sh('echo "pwd=$(pwd) home=$HOME user=$(id -un)"; . /etc/os-release && echo "os=$PRETTY_NAME"; node --version; nproc; free -m | head -2');
  const base = `${info.match(/pwd=(\S+)/)[1]}/lac`;
  await sh(`mkdir -p ${base}/app ${base}/tests && cd ${base} && npm init -y >/dev/null && npm install --no-audit --no-fund @playwright/test@${PW}`);
  await sh(`cd ${base} && npx playwright install-deps chromium`, { sudo: true });
  await sh(`cd ${base} && PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install --only-shell chromium`);
  const files = ['app/server.mjs', 'stream-reporter.mjs', 'playwright.config.ts', 'run.sh', 'sec.mjs'];
  await sb.writeFiles(files.map((f) => ({ path: `${base}/${f}`, content: fs.readFileSync(path.join(ROOT, 'box', f)), mode: f.endsWith('.sh') ? 0o755 : 0o644 })));
  // Smoke-test the toolchain before snapshotting (still with Internet; the real test is deny-all later).
  await sb.writeFiles([{ path: `${base}/tests/exercise.spec.ts`, content: fs.readFileSync(path.join(ROOT, 'specs', 'canvas.spec.ts')) }]);
  const smoke = await sh(`bash ${base}/run.sh`);
  if (!/@@TEST_END \d+ passed/.test(smoke)) throw new Error('smoke test did not pass');
  await sh(`rm -rf ${base}/tests/* ${base}/out && du -sh ${base}/node_modules ${base} 2>/dev/null | tail -2`);
  const snap = await sb.snapshot({ expiration: 0 });
  snapshotId = snap.snapshotId ?? snap.id;
  const meta = await Snapshot.get({ ...sdkCreds(), snapshotId });
  const rec = { kind: 'snapshot-build', snapshotId, sizeBytes: meta.sizeBytes, status: meta.status, region: meta.region ?? meta.regions, expiresAt: meta.expiresAt ?? 'never', buildMs: Date.now() - t0, builderSandbox: sb.name, playwright: PW };
  ledger(rec); log('snapshot:', rec);
  writeState({ snapshotId, base, playwright: PW, builderSandbox: sb.name });
} catch (e) {
  log('BUILD FAILED', describeError(e));
  try { await sb.stop(); } catch {}
  process.exit(1);
}
