import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { expectNoAlert, openOrderWhen } from '@utils/orders';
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

  const order = await openOrderWhen(
    page,
    { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: SO },
    (s) => s.values['Linked Purchase Order'] === PO && !s.alerts.some((a) => a.code === 'NO-SUPPLY'),
    `${SO} is not linked to ${PO} without NO-SUPPLY yet`,
  );
  try {
    expect(order.values['Linked Purchase Order'], `${SO} should be linked to the purchase order with the same material and quantity`).toBe(PO);
    expectNoAlert(order.alerts, ['NO-SUPPLY'], SO);
  } finally {
    await restoreQuietly(order.restore, `the Sales Orders filter narrowed to ${SO}`);
  }
});
