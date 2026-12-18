// After the PoC: prove no pre-existing project was modified (updatedAt unchanged, same Git link state).
import fs from 'node:fs';
import { creds, readState, vercelApi, log, ROOT } from './lib.mjs';

const c = creds();
const { teamId } = readState();
const before = JSON.parse(fs.readFileSync(`${ROOT}/projects-baseline.json`, 'utf8')).projects;
const changed = [];
for (const b of before) {
  const now = await vercelApi('GET', `/v9/projects/${b.id}${teamId ? `?teamId=${teamId}` : ''}`);
  if (now.status !== 200) { changed.push({ name: b.name, issue: `HTTP ${now.status}` }); continue; }
  if (now.json.updatedAt !== b.updatedAt || !!now.json.link !== b.gitLinked) changed.push({ name: b.name, updatedAtBefore: b.updatedAt, updatedAtNow: now.json.updatedAt });
}
log(changed.length ? 'CHANGED PROJECTS (investigate — may be your own activity):' : `All ${before.length} pre-existing projects unchanged.`, changed);
void c;
