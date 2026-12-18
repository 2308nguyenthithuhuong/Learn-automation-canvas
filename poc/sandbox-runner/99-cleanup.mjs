// Stop any PoC sandbox still running. With --delete-snapshot also delete the base snapshot.
import { Sandbox, Snapshot, sdkCreds, TAG, readState, log } from './lib.mjs';

let stopped = 0;
for await (const s of await Sandbox.list({ ...sdkCreds(), tags: TAG, limit: 100 })) {
  if (['running', 'pending', 'starting'].includes(String(s.status))) { await (await Sandbox.get({ ...sdkCreds(), name: s.name })).stop(); stopped += 1; }
}
log('stopped running PoC sandboxes:', stopped);
if (process.argv.includes('--delete-snapshot')) {
  const { snapshotId } = readState();
  if (snapshotId) { await (await Snapshot.get({ ...sdkCreds(), snapshotId })).delete(); log('deleted base snapshot', snapshotId); }
}
