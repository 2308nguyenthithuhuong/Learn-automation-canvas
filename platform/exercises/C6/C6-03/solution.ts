import { expect, test } from '@fixtures';
import { salesOrder } from '@utils/payloads';
import { runStamp } from '@utils/seed';

const APP_URL = process.env.APP_URL ?? 'http://127.0.0.1:4401';
const SO = `${runStamp('c6-03')}1SOTST`;

/** Publish messages to a topic, then read the run's log: "succeeded" alone proves nothing was written. */
async function publish(topic: string, messages: Record<string, unknown>[]): Promise<string> {
  const response = await fetch(`${APP_URL}/api/ops/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, messages }),
  });
  if (!response.ok) throw new Error(`publishing to ${topic} failed: HTTP ${response.status}`);
  const { runId } = (await response.json()) as { runId: string; status: string };

  const log = (await (await fetch(`${APP_URL}/api/ops/publish/${runId}/log`)).json()) as { lines: string[] };
  if (log.lines.some((line) => /error|0 message\(s\) written/i.test(line))) {
    throw new Error(`Publish run ${runId} reported success but produced nothing for ${topic}:\n${log.lines.join('\n')}`);
  }
  return runId;
}

test('a publish that produced nothing fails at the publish step', async () => {
  await expect(publish('sales-orders', [salesOrder({ salesOrderNumber: SO })])).rejects.toThrow(/0 message\(s\) written to sales-orders/);
});
