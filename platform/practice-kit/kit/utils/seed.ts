import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Creating test data by publishing messages — the only way orders come into existence in the app.
 * Publishing returns at once and says "succeeded", but that only means the message was accepted:
 * the order appears on screen after the app's enrichment has run (seconds later). Always follow a
 * publish with a wait on the thing you actually need.
 *
 * Runs in the TEST process (Node), not in the browser: it talks to the app over HTTP directly.
 */

export type Topic = 'sales-orders' | 'purchase-orders' | 'goods-issues';
export type SeedPair = { topic: Topic; messages: Record<string, unknown>[] };

const APP_URL = () => process.env.APP_URL ?? 'http://127.0.0.1:4401';

/**
 * Publish every pair, in order, then read each run's log to prove the messages were really
 * produced — a publish can report success while writing nothing.
 */
export async function publishMessages(pairs: SeedPair[]): Promise<string[]> {
  if (!pairs.length) throw new Error('publishMessages was given nothing to publish.');
  const runIds: string[] = [];
  for (const { topic, messages } of pairs) {
    const response = await fetch(`${APP_URL()}/api/ops/publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic, messages }) });
    if (!response.ok) throw new Error(`publishing to ${topic} failed: HTTP ${response.status}`);
    const { runId } = (await response.json()) as { runId: string };
    const log = (await (await fetch(`${APP_URL()}/api/ops/publish/${runId}/log`)).json()) as { lines: string[] };
    if (log.lines.some((line) => /error|0 message\(s\) written/i.test(line))) {
      throw new Error(`Publish run ${runId} reported success but produced nothing for ${topic}:\n${log.lines.join('\n')}`);
    }
    console.log(`[seed] ${runId}: ${log.lines.join(' | ')}`);
    runIds.push(runId);
  }
  return runIds;
}

/** `E2E_REUSE_RUN=<stamp>` reuses an earlier run's orders while you develop what comes after seeding. */
export const REUSED_RUN = process.env.E2E_REUSE_RUN?.trim().toUpperCase() || undefined;

/**
 * The per-run prefix of every seeded order number. Stable within one `playwright test` invocation
 * (a restarted worker gets the same orders back), different between invocations.
 */
export function runStamp(key = ''): string {
  if (REUSED_RUN) return REUSED_RUN;
  const invocation = process.env.E2E_RUN_STAMP ?? (process.env.E2E_RUN_STAMP = Date.now().toString(36).toUpperCase());
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) % 1296;
  return (invocation.slice(-6) + hash.toString(36).padStart(2, '0')).toUpperCase();
}

const marker = (stamp: string) => path.join(os.tmpdir(), `mini-ops-seeded-${stamp}`);

/** Whether `stamp`'s orders were already published (by `E2E_REUSE_RUN` or an earlier worker). */
export function seededAlready(stamp: string): boolean {
  return Boolean(REUSED_RUN) || fs.existsSync(marker(stamp));
}

export function markSeeded(stamp: string): void {
  fs.writeFileSync(marker(stamp), new Date().toISOString());
}
