// Re-read final metering for every PoC sandbox (Vercel populates usage after the VM stops).
import fs from 'node:fs';
import { Sandbox, sdkCreds, ROOT, log, ledger } from './lib.mjs';

const names = new Set();
for (const line of fs.readFileSync(`${ROOT}/ledger.jsonl`, 'utf8').split('\n').filter(Boolean)) {
  const e = JSON.parse(line); if (e.sandbox) names.add(e.sandbox); if (e.builderSandbox) names.add(e.builderSandbox);
}
const rows = [];
for (const name of names) {
  try {
    const s = await Sandbox.get({ ...sdkCreds(), name });
    rows.push({ name, status: String(s.status), vcpus: s.vcpus, memoryMb: s.memory, activeCpuMs: s.totalActiveCpuDurationMs ?? s.activeCpuUsageMs, durationMs: s.totalDurationMs, ingress: s.totalIngressBytes ?? s.networkTransfer?.ingress, egress: s.totalEgressBytes ?? s.networkTransfer?.egress });
  } catch (e) { rows.push({ name, error: String(e.message).slice(0, 100) }); }
}
ledger({ kind: 'metering', rows });
log('metering rows', rows.length);
