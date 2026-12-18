// Cleanup check: only the base snapshot exists, and no PoC sandbox is still running.
import { Sandbox, Snapshot, sdkCreds, TAG, readState, log, ledger } from './lib.mjs';

const { snapshotId } = readState();
const snaps = [];
for await (const s of await Snapshot.list({ ...sdkCreds(), limit: 50 })) snaps.push({ id: s.id, status: s.status, sizeBytes: s.sizeBytes, expiresAt: s.expiresAt ?? 'never', isBase: s.id === snapshotId });
const boxes = [];
for await (const s of await Sandbox.list({ ...sdkCreds(), tags: TAG, limit: 100 })) boxes.push({ name: s.name, status: s.status, persistent: s.persistent });
const summary = {
  snapshots: snaps,
  liveSnapshotsOtherThanBase: snaps.filter((s) => !s.isBase && s.status === 'created').length,
  sandboxesSeen: boxes.length,
  byStatus: boxes.reduce((m, b) => ({ ...m, [b.status]: (m[b.status] ?? 0) + 1 }), {}),
  stillRunning: boxes.filter((b) => ['running', 'pending', 'starting'].includes(String(b.status))).map((b) => b.name),
};
ledger({ kind: 'persistence-check', ...summary });
log('persistence check', summary);
