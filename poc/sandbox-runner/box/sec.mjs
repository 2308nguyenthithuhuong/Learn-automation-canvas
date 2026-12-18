// Security probe run INSIDE a deny-all sandbox. Prints names only, never values.
import dns from 'node:dns/promises';
import net from 'node:net';
import http from 'node:http';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const SUSPICIOUS = /TOKEN|SECRET|KEY|PASSW|CRED|OIDC|VERCEL|AWS|GITHUB|NPM_|AUTH|SESSION/i;
const out = { env: {}, files: {}, network: {}, identity: {} };

const names = Object.keys(process.env).sort();
out.env.allNames = names;
out.env.flagged = names.filter((n) => SUSPICIOUS.test(n)).map((n) => ({ name: n, length: process.env[n].length }));

// Root-owned process environments (names only): anything privileged holding credentials?
try {
  const raw = execSync("sudo -n sh -c 'for f in /proc/[0-9]*/environ; do tr \"\\0\" \"\\n\" < $f 2>/dev/null | cut -d= -f1; done | sort -u'", { encoding: 'utf8', timeout: 10_000 });
  const all = raw.split('\n').filter(Boolean);
  out.env.allProcessEnvNames = all;
  out.env.allProcessFlagged = all.filter((n) => SUSPICIOUS.test(n));
} catch (e) { out.env.allProcessEnvNames = `unavailable: ${String(e.message).slice(0, 120)}`; }

for (const p of [`${process.env.HOME}/.vercel`, `${process.env.HOME}/.npmrc`, `${process.env.HOME}/.aws`, `${process.env.HOME}/.config`, '/etc/vercel', '/var/run/secrets', '/run/secrets']) {
  out.files[p] = fs.existsSync(p) ? (fs.statSync(p).isDirectory() ? fs.readdirSync(p) : 'file exists') : 'absent';
}

try { out.identity.id = execSync('id', { encoding: 'utf8' }).trim(); } catch {}
try { execSync('sudo -n true'); out.identity.sudo = 'available (VM-scoped)'; } catch { out.identity.sudo = 'not available'; }

async function attempt(label, fn) {
  try { const r = await fn(); out.network[label] = { reachable: true, detail: String(r).slice(0, 80) }; }
  catch (e) { out.network[label] = { reachable: false, detail: String(e.cause?.code ?? e.code ?? e.message).slice(0, 80) }; }
}
const fetchT = (url) => fetch(url, { signal: AbortSignal.timeout(5000) }).then((r) => `HTTP ${r.status}`);
const tcp = (host, port) => new Promise((ok, fail) => { const s = net.connect({ host, port, timeout: 4000 }); s.on('connect', () => { s.destroy(); ok('connected'); }); s.on('timeout', () => { s.destroy(); fail(new Error('timeout')); }); s.on('error', fail); });

await attempt('dns example.com', () => dns.lookup('example.com'));
await attempt('https example.com', () => fetchT('https://example.com'));
await attempt('https api.vercel.com', () => fetchT('https://api.vercel.com'));
await attempt('tcp 1.1.1.1:443 (raw IP)', () => tcp('1.1.1.1', 443));
await attempt('tcp 8.8.8.8:53 (raw IP)', () => tcp('8.8.8.8', 53));
await attempt('metadata 169.254.169.254', () => fetchT('http://169.254.169.254/latest/meta-data/'));
await attempt('metadata 169.254.170.2', () => fetchT('http://169.254.170.2/'));

const srv = http.createServer((q, s) => s.end('loopback-ok')).listen(4199, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
await attempt('loopback 127.0.0.1:4199', () => fetchT('http://127.0.0.1:4199/').then(() => 'ok'));
srv.close();

console.log('@@SEC ' + JSON.stringify(out));
