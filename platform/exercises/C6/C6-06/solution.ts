import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { rowDetailValue } from '@utils/grid';
import { findSeededOrder } from '@utils/orders';
import { salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

automatedOn('practice-test');

const SO = `${runStamp('c6-06')}1SOTST`;

test('a freshly seeded order is found on Sales Orders', async ({ page }) => {
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
  await openAuthenticatedApp(page);

  const { restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO, timeout: 120_000 });
  try {
    expect(await rowDetailValue(page, 'Sales Order Number'), 'the grid opened another order than the seeded one').toBe(SO);
    expect(await rowDetailValue(page, 'Active Stage'), `${SO} is fully confirmed, so it should be past Pending Confirmation`).toBe('Order Confirmed');
  } finally {
    await restoreQuietly(restore, `the Sales Orders filter narrowed to ${SO}`);
  }
});
