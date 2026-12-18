// Security gate. Runs the probe inside a deny-all sandbox created exactly like a learner run.
// Any secret-looking variable or any reachable external destination = FAIL and the PoC stops here.
import { Sandbox, sdkCreds, TAG, readState, log, ledger, describeError } from './lib.mjs';

const { snapshotId, base } = readState();
const sb = await Sandbox.create({ ...sdkCreds(), source: { type: 'snapshot', snapshotId }, resources: { vcpus: 1 }, timeout: 120_000, persistent: false, networkPolicy: 'deny-all', tags: TAG });
let verdict = 'FAIL', findings = [];
try {
  const r = await sb.runCommand({ cmd: 'node', args: [`${base}/sec.mjs`] });
  const out = await r.output('both');
  const line = out.split('\n').find((l) => l.startsWith('@@SEC '));
  if (!line) throw new Error('probe produced no result: ' + out.slice(-400));
  const res = JSON.parse(line.slice(6));
  const external = Object.entries(res.network).filter(([k, v]) => !k.startsWith('loopback') && v.reachable);
  const loopbackOk = res.network['loopback 127.0.0.1:4199']?.reachable === true;
  if (res.env.flagged.length) findings.push({ issue: 'secret-looking env vars in the learner process', names: res.env.flagged });
  if (Array.isArray(res.env.allProcessFlagged) && res.env.allProcessFlagged.length) findings.push({ issue: 'secret-looking env vars in some VM process (root view)', names: res.env.allProcessFlagged });
  if (external.length) findings.push({ issue: 'external network reachable under deny-all', where: external });
  if (!loopbackOk) findings.push({ issue: 'loopback NOT reachable under deny-all (app cannot run)', detail: res.network['loopback 127.0.0.1:4199'] });
  verdict = findings.length ? 'FAIL' : 'PASS';
  ledger({ kind: 'security', verdict, findings, probe: res });
  log('SECURITY', verdict, JSON.stringify({ findings, network: res.network, identity: res.identity, files: res.files, learnerEnvNames: res.env.allNames, rootProcessEnvNames: res.env.allProcessEnvNames }, null, 1));
} catch (e) { log('security probe error', describeError(e)); ledger({ kind: 'security', verdict: 'ERROR', error: describeError(e) }); }
finally { const f = await sb.stop(); ledger({ kind: 'security-stop', sandbox: sb.name, activeCpuMs: f.activeCpuUsageMs ?? f.activeCpuDurationMs, networkTransfer: f.networkTransfer }); }
process.exit(verdict === 'PASS' ? 0 : 3);
