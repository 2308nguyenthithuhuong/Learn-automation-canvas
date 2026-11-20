import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { rowDetailValue } from '@utils/grid';
import { expectNoAlert, findSeededOrder, has, openOrderWhen } from '@utils/orders';
import { purchaseOrder, purchaseOrders, quantity, salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

automatedOn('practice-test');

const RUN = runStamp('c6-07');
const SO = `${RUN}1SOTST`;
const PO = `${RUN}1POTST`;

test('the sales order links to its purchase order and loses NO-SUPPLY', async ({ page }) => {
  const qty = quantity();
  await publishMessages([
    purchaseOrders(purchaseOrder({ purchaseOrderNumber: PO, material: '102088', quantity: qty })),
    salesOrders(salesOrder({ salesOrderNumber: SO, material: '102088', quantity: qty })),
  ]);
  await openAuthenticatedApp(page);

  // TODO 1: the link forms later and the panel never refreshes — replace this one-shot read with
  //         openOrderWhen(..., ready, what): Linked Purchase Order === PO AND no NO-SUPPLY alert
  const { restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO });
  try {
    expect(await rowDetailValue(page, 'Linked Purchase Order'), `${SO} should be linked`).toBe(PO);
    // TODO 2: expectNoAlert(order.alerts, ['NO-SUPPLY'], SO)
  } finally {
    await restoreQuietly(restore, `the Sales Orders filter narrowed to ${SO}`);
  }
});
