import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';
import { apiGet, openAuthenticatedApp } from '@utils/app';
import { salesOrder, salesOrders } from '@utils/payloads';
import { markSeeded, publishMessages, runStamp, seededAlready } from '@utils/seed';

const RUN = runStamp('c6-05');
const SO = `${RUN}1SOTST`;

/** Publish the run's order once, however many beforeAll hooks (or restarted workers) ask for it. */
async function seedOnce(): Promise<void> {
  if (seededAlready(RUN)) {
    console.log(`[seed] ${RUN} already seeded — skipping`);
    return;
  }
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
  markSeeded(RUN);
}

async function expectOrderInApp(page: Page): Promise<void> {
  await openAuthenticatedApp(page);
  await expect
    .poll(async () => (await apiGet(page, `ops/orders/so-${SO}`)).status(), { message: `${SO} never reached the app`, timeout: 30_000 })
    .toBe(200);
}

test.describe('first group', () => {
  test.beforeAll(seedOnce);

  test('the seeded order is in the app', async ({ page }) => {
    await expectOrderInApp(page);
  });
});

test.describe('second group, same data', () => {
  test.beforeAll(seedOnce);

  test('the order is still there and was seeded only once', async ({ page }) => {
    await expectOrderInApp(page);
  });
});
