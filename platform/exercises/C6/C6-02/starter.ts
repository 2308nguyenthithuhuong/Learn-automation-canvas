import { expect, test } from '@fixtures';
import { apiGet, openAuthenticatedApp } from '@utils/app';
import { salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

const SO = `${runStamp('c6-02')}1SOTST`;

test('a published order reaches the app later, not at once', async ({ page }) => {
  await openAuthenticatedApp(page);
  const status = async () => (await apiGet(page, `ops/orders/so-${SO}`)).status();

  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);

  // TODO 1: right after publishing the order is NOT in the app yet — expect 404, with a message
  // TODO 2: then wait with expect.poll (timeout 30 s) until the app answers 200
  expect(await status(), `${SO} is not in the app`).toBe(200);
});
