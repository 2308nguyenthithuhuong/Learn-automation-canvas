// PREFLIGHT — creates no sandbox.
//
// Part A uses the TEAM token (env.VERCEL_TOKEN) only for steps that genuinely need team level:
//   A1 token check · A2 plan check · A3 baseline of existing projects (read-only)
//   A4 create the empty lac-runner-poc project (only if absent) · A5 separation checks
//   A6 mint a token scoped to lac-runner-poc with a short expiry, stored in settings.json
// Part B uses ONLY the new PROJECT token to verify, against the real APIs, that it can do what the
// PoC needs (Sandbox + Snapshot) and cannot see anything else. Any failure → STOP, no fallback.
//
// Writes: one POST to create the project (if absent), one POST to create the project token,
// one line added to settings.json. Everything else is read-only. Never prints a token.
import fs from 'node:fs';
import { creds, vercelApi, writeState, log, ROOT, SETTINGS, Sandbox, Snapshot, APIError, registerSecret, redact } from './lib.mjs';

const PROJECT_TOKEN_HOURS = 8; // shortest practical: covers this PoC's review pauses; re-mint needs a new team token
const results = { partA: {}, partB: {}, risks: [] };
const stop = (why) => { results.verdict = `STOP: ${why}`; finish(2); };
function finish(code) {
  fs.writeFileSync(`${ROOT}/preflight-result.json`, redact(JSON.stringify(results, null, 2)));
  log('\n=== PREFLIGHT RESULT ===\n' + JSON.stringify(results, null, 2));
  process.exit(code);
}

const c = creds();
if (!c.teamToken) stop('VERCEL_TOKEN (team-scoped) is not set in settings.json env');
if (c.projectName !== 'lac-runner-poc') stop(`VERCEL_PROJECT must be "lac-runner-poc" (found ${JSON.stringify(c.projectName ?? null)})`);

// ---------- Part A: team token ----------
const me = await vercelApi('GET', '/v2/user');
if (me.status !== 200) stop(`team token rejected (HTTP ${me.status})`);
const teamId = c.teamId || me.json.user?.defaultTeamId;
if (!teamId) stop('could not resolve the personal team id');
writeState({ teamId });
const q = `teamId=${teamId}`;
const tok = await vercelApi('GET', '/v5/user/tokens/current');
const tt = tok.json?.token ?? {};
const teamHoursLeft = tt.expiresAt ? Math.round(((tt.expiresAt - Date.now()) / 3_600_000) * 10) / 10 : null;
results.partA.A1_teamToken = { valid: true, name: tt.name ?? null, kind: tt.kind ?? null, scopes: (tt.scopes ?? []).map((s) => ({ type: s.type, teamScoped: !!s.teamId })), expiresAt: tt.expiresAt ? new Date(tt.expiresAt).toISOString() : 'NEVER', hoursLeft: teamHoursLeft };
if (tok.status !== 200) stop(`could not read team token metadata (HTTP ${tok.status}) — expiry unverifiable`);
if (teamHoursLeft === null || teamHoursLeft > 48) stop('team token has no expiry or more than 48 h left');

const team = await vercelApi('GET', `/v2/teams/${teamId}`);
const plan = team.json?.billing?.plan ?? me.json.user?.billing?.plan ?? 'unknown';
results.partA.A2_plan = plan;
if (plan !== 'hobby') stop(`plan is "${plan}", not "hobby" — usage could be billed; needs explicit approval`);

const projects = [];
let until;
do {
  const page = await vercelApi('GET', `/v9/projects?limit=100${until ? `&until=${until}` : ''}`);
  if (page.status !== 200) stop(`could not list projects (HTTP ${page.status})`);
  for (const p of page.json.projects ?? []) projects.push({ id: p.id, name: p.name, updatedAt: p.updatedAt, gitLinked: !!p.link });
  until = page.json.pagination?.next;
} while (until);
const others = projects.filter((p) => p.name !== 'lac-runner-poc');
const baselineFile = `${ROOT}/projects-baseline.json`;
if (!fs.existsSync(baselineFile)) fs.writeFileSync(baselineFile, JSON.stringify({ takenAt: new Date().toISOString(), projects: others }, null, 2));
results.partA.A3_baseline = { existingProjects: others.length, names: others.map((p) => p.name), file: 'projects-baseline.json (local only)' };

let proj = await vercelApi('GET', `/v9/projects/lac-runner-poc`);
let createdNow = false;
if (proj.status === 404) {
  const created = await vercelApi('POST', `/v11/projects`, { name: 'lac-runner-poc' });
  if (![200, 201].includes(created.status)) stop(`project creation failed (HTTP ${created.status} ${created.json?.error?.code ?? ''})`);
  createdNow = true;
  proj = await vercelApi('GET', `/v9/projects/lac-runner-poc`);
}
if (proj.status !== 200) stop(`project lookup failed (HTTP ${proj.status})`);
const p = proj.json;
writeState({ projectId: p.id, projectName: p.name });

const deps = await vercelApi('GET', `/v6/deployments?projectId=${p.id}&limit=5`);
const domains = await vercelApi('GET', `/v9/projects/${p.id}/domains`);
const envs = await vercelApi('GET', `/v9/projects/${p.id}/env`);
const sep = {
  createdNow,
  gitLinked: !!p.link,
  deployments: deps.status === 200 ? deps.json.deployments.length : `unknown (HTTP ${deps.status})`,
  productionTarget: !!p.targets?.production,
  domains: (domains.json?.domains ?? []).map((d) => d.name),
  environmentVariables: (envs.json?.envs ?? []).length,
  framework: p.framework ?? null,
};
results.partA.A4_A5_project = sep;
const sepProblems = [];
if (!createdNow) sepProblems.push('project already existed before this preflight (not created by it)');
if (sep.gitLinked) sepProblems.push('Git linked');
if (sep.deployments !== 0) sepProblems.push(`deployments: ${sep.deployments}`);
if (sep.productionTarget) sepProblems.push('production target');
if (sep.environmentVariables) sepProblems.push('environment variables present');
if (sepProblems.length && !(sepProblems.length === 1 && !createdNow && process.argv.includes('--allow-existing-empty'))) stop(sepProblems.join('; '));

// A6: mint the project-scoped token (or reuse one already stored and still valid)
let projectToken = c.projectToken;
if (!projectToken) {
  const minted = await vercelApi('POST', `/v3/user/tokens`, { name: 'lac-sandbox-poc-project', projectId: p.id, expiresAt: Date.now() + PROJECT_TOKEN_HOURS * 3_600_000 });
  if (![200, 201].includes(minted.status) || !minted.json?.token) stop(`could not create the project-scoped token (HTTP ${minted.status} ${minted.json?.error?.code ?? ''})`);
  // The raw response was redacted for known secrets only; read the bearer value from a fresh, unlogged parse.
  projectToken = registerSecret(minted.json.bearerToken);
  if (!projectToken || projectToken === '[REDACTED]') stop('token response had no bearer value');
  // Insert one line into settings.json "env" without reformatting the file (CRLF, 2-space indent preserved).
  const raw = fs.readFileSync(SETTINGS, 'utf8');
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const anchor = raw.match(/"env"\s*:\s*\{\r?\n([ \t]*)/);
  if (!anchor) stop('could not find "env" block in settings.json');
  const updated = raw.replace(/"env"\s*:\s*\{\r?\n/, (m) => `${m}${anchor[1]}"VERCEL_PROJECT_TOKEN": ${JSON.stringify(projectToken)},${nl}`);
  if (JSON.parse(updated).env.VERCEL_PROJECT_TOKEN !== projectToken) stop('settings.json update did not verify');
  fs.writeFileSync(SETTINGS, updated);
  results.partA.A6_projectToken = { created: true, id: minted.json.token.id, name: minted.json.token.name, expiresAt: new Date(minted.json.token.expiresAt).toISOString(), storedIn: 'settings.json env.VERCEL_PROJECT_TOKEN' };
  writeState({ projectTokenId: minted.json.token.id });
} else {
  results.partA.A6_projectToken = { created: false, note: 'VERCEL_PROJECT_TOKEN already present — reusing it' };
}

// ---------- Part B: project token ONLY (the team token is not used below this line) ----------
const pt = { token: projectToken, teamId, projectId: p.id };
const asProject = (m, u) => vercelApi(m, u, undefined, 'project');
const expectStatus = async (label, fn, allowed) => {
  try { const r = await fn(); return { label, outcome: 'ok', detail: r }; }
  catch (e) {
    const status = e instanceof APIError ? e.response?.status : null;
    const code = e instanceof APIError ? (e.json?.error?.code ?? null) : null;
    return { label, outcome: allowed.includes(status) ? 'authorized (rejected for the expected reason)' : 'FAILED', status, code, message: redact(e.message).slice(0, 160) };
  }
};

const meta = await asProject('GET', '/v5/user/tokens/current');
const pm = meta.json?.token ?? {};
results.partB.B1_tokenMetadata = { http: meta.status, scopes: pm.scopes ?? null, expiresAt: pm.expiresAt ? new Date(pm.expiresAt).toISOString() : null };

// Required capabilities — real Sandbox/Snapshot API calls, none of which creates a sandbox.
const required = [];
required.push(await expectStatus('Sandbox.list (read sandboxes in lac-runner-poc)', async () => { let n = 0; for await (const _ of await Sandbox.list({ ...pt, limit: 5 })) n += 1; return `listed, ${n} sandboxes`; }, []));
required.push(await expectStatus('Snapshot.list (read snapshots in lac-runner-poc)', async () => { let n = 0; for await (const _ of await Snapshot.list({ ...pt, limit: 5 })) n += 1; return `listed, ${n} snapshots`; }, []));
required.push(await expectStatus('Snapshot.get on a non-existent id (read permission probe)', () => Snapshot.get({ ...pt, snapshotId: 'snap_lacpoc_does_not_exist' }), [404]));
// Create-permission probe: a create that must fail validation (unknown snapshot) BEFORE any VM exists.
// 404/400/422 = authorized but invalid input; 401/403 = not permitted.
required.push(await expectStatus('Sandbox.create with a non-existent snapshot (create permission probe)', () => Sandbox.create({ ...pt, source: { type: 'snapshot', snapshotId: 'snap_lacpoc_does_not_exist' }, persistent: false, networkPolicy: 'deny-all', resources: { vcpus: 1 }, timeout: 60_000, tags: { app: 'lac-poc', role: 'permission-probe' } }), [400, 404, 422]));
results.partB.B2_requiredCapabilities = required;

// Prove the probe created nothing.
const after = []; for await (const s of await Sandbox.list({ ...pt, limit: 20 })) after.push({ name: s.name, status: s.status });
results.partB.B3_sandboxesAfterProbes = after;

// Restriction checks — the project token must NOT see other projects or team-wide data (read-only probes).
const restriction = [];
const listAll = await asProject('GET', '/v9/projects?limit=100');
const visibleNames = (listAll.json?.projects ?? []).map((x) => x.name);
restriction.push({ label: 'list all projects', http: listAll.status, visibleOtherProjects: visibleNames.filter((n) => n !== 'lac-runner-poc') });
for (const other of others.slice(0, 3)) {
  const r = await asProject('GET', `/v9/projects/${other.id}`);
  restriction.push({ label: `read another project (${other.name})`, http: r.status });
}
const teamDeps = await asProject('GET', '/v6/deployments?limit=5');
restriction.push({ label: 'list team-wide deployments', http: teamDeps.status, visible: (teamDeps.json?.deployments ?? []).map((d) => d.name).filter((n) => n !== 'lac-runner-poc') });
results.partB.B4_restriction = restriction;

// ---------- Verdict ----------
const failedRequired = required.filter((r) => r.outcome === 'FAILED');
const leakedAccess = restriction.filter((r) => (r.visibleOtherProjects?.length || r.visible?.length) || (/read another project/.test(r.label) && r.http === 200));
if (after.length) results.risks.push('a sandbox exists after the permission probes — investigate before continuing');
if (failedRequired.length) results.risks.push('project token lacks a required Sandbox/Snapshot capability → STOP (no fallback to team token without approval)');
if (leakedAccess.length) results.risks.push('project token can read resources outside lac-runner-poc → STOP (not least privilege)');
results.risks.push('Snapshot CREATE permission cannot be probed without a running sandbox; it is first exercised by the snapshot build (security gate step).');
results.risks.push('Free-tier quotas are account-wide: PoC usage shares the Hobby allowance with your other projects.');

// Token leak scan of every PoC file (outside node_modules), for both tokens.
const leaks = [];
const walk = (dir) => { for (const f of fs.readdirSync(dir, { withFileTypes: true })) { if (f.name === 'node_modules') continue; const full = `${dir}/${f.name}`; if (f.isDirectory()) walk(full); else { const t = fs.readFileSync(full, 'utf8'); if ((c.teamToken && t.includes(c.teamToken)) || t.includes(projectToken)) leaks.push(full.replace(ROOT, '.')); } } };
walk(ROOT);
results.tokenLeakScan = leaks.length ? `FOUND IN ${leaks.join(', ')}` : 'clean (both tokens absent from all PoC files)';
if (leaks.length) results.risks.push('token found in a PoC file → STOP');

const blocking = after.length || failedRequired.length || leakedAccess.length || leaks.length;
results.verdict = blocking ? 'STOP — see risks' : 'PREFLIGHT OK — no sandbox created. Next: revoke the team token and remove VERCEL_TOKEN from settings.json.';
finish(blocking ? 2 : 0);
