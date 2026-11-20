import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { narrowToRow, rowDetailValue } from '@utils/grid';
import { findSeededOrder } from '@utils/orders';
import { salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

automatedOn('practice-test');

const SO = `${runStamp('c6-06')}1SOTST`;

test('a freshly seeded order is found on Sales Orders', async ({ page }) => {
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
  await openAuthenticatedApp(page);

  // TODO 1: the order is not there yet — replace this one-shot narrowToRow with findSeededOrder
  const { restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: SO }]);

  // TODO 2: inside try: check Sales Order Number is SO and Active Stage is 'Order Confirmed' (with messages)
  // TODO 3: inside finally: restoreQuietly(restore, '...')
  await restore();
});
