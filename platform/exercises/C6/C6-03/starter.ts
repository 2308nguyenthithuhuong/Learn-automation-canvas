import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { findSeededOrder } from '@utils/orders';
import { salesOrder } from '@utils/payloads';
import { runStamp } from '@utils/seed';

const APP_URL = process.env.APP_URL ?? 'http://127.0.0.1:4401';
const SO = `${runStamp('c6-03')}1SOTST`;

/** Publish messages to a topic. */
async function publish(topic: string, messages: Record<string, unknown>[]): Promise<string> {
  const response = await fetch(`${APP_URL}/api/ops/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, messages }),
  });
  expect(response.ok, `publishing to ${topic} failed: HTTP ${response.status}`).toBe(true);
  const { runId, status } = (await response.json()) as { runId: string; status: string };
  expect(status, `publish run ${runId}`).toBe('succeeded');
  console.log(`[seed] ${runId} ${status}`);
  // TODO 1: read GET /api/ops/publish/<runId>/log and throw when it says nothing was written
  return runId;
}

test('seed an order and find it on Sales Orders', async ({ page }) => {
  // TODO 2: this environment's producer is down — prove publish() fails right here with
  //         `await expect(publish(...)).rejects.toThrow(/0 message\(s\) written/)` and drop the UI wait
  await publish('sales-orders', [salesOrder({ salesOrderNumber: SO })]);
  await openAuthenticatedApp(page);
  const { restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO, timeout: 20_000 });
  await restore();
});
