import { expect, test } from '@fixtures';
import { apiGet, openAuthenticatedApp } from '@utils/app';
import { salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

const SO = `${runStamp('c6-02')}1SOTST`;

test('a published order reaches the app later, not at once', async ({ page }) => {
  await openAuthenticatedApp(page);
  const status = async () => (await apiGet(page, `ops/orders/so-${SO}`)).status();

  const runIds = await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
  expect(runIds, 'one publish run per topic').toHaveLength(1);

  // "succeeded" only means the message was accepted: enrichment has not created the order yet.
  expect(await status(), `${SO} was already in the app right after publishing`).toBe(404);

  await expect
    .poll(status, { message: `${SO} never reached the app after publishing`, timeout: 30_000 })
    .toBe(200);
});
