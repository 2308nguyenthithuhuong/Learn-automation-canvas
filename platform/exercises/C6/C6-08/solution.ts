import type { Locator, Page } from '@playwright/test';
import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openDetailsTab, openFirstRow, readRowAlerts } from '@utils/grid';
import { holdsFor } from '@utils/loading';
import { has, openOrderWhen } from '@utils/orders';
import { purchaseOrder, purchaseOrders, quantity, salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

automatedOn('practice-test');

const RUN = runStamp('c6-08');
const target = (order: string) => ({ dashboard: 'Sales Orders', keyField: 'Sales Order Number', order });

/** Fresh alert codes of the narrowed row: re-open it, the panel never refreshes by itself. */
async function freshAlertCodes(page: Page, grid: Locator): Promise<string[]> {
  await openFirstRow(page, grid);
  await openDetailsTab(page, 'Alerts');
  return (await readRowAlerts(page)).map((a) => a.code);
}

test('PEND-OVERDUE does not appear for an order created 1 day ago', async ({ page }) => {
  const so = `${RUN}1SOTST`;
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: so, confirmedQuantity: 0, createdDaysAgo: 1 }))]);
  await openAuthenticatedApp(page);

  // Positive anchor: the right order, pending, with the alert that IS expected.
  const order = await openOrderWhen(page, target(so), (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF')(s.alerts), `${so} is not pending with PEND-CONF yet`);
  try {
    const held = await holdsFor(page, 10_000, async () => {
      const codes = await freshAlertCodes(page, order.grid);
      return codes.includes('PEND-CONF') && !codes.includes('PEND-OVERDUE');
    });
    expect(held, `PEND-OVERDUE appeared on ${so}, created only 1 day ago`).toBe(true);
  } finally {
    await restoreQuietly(order.restore, `the Sales Orders filter narrowed to ${so}`);
  }
});

test('a long enough window catches a change that arrives late', async ({ page }) => {
  const so = `${RUN}2SOTST`;
  const po = `${RUN}2POTST`;
  const qty = quantity();
  await publishMessages([
    purchaseOrders(purchaseOrder({ purchaseOrderNumber: po, material: '102066', quantity: qty })),
    salesOrders(salesOrder({ salesOrderNumber: so, material: '102066', quantity: qty })),
  ]);
  await openAuthenticatedApp(page);

  const order = await openOrderWhen(page, target(so), (s) => s.values['Active Stage'] === 'Order Confirmed' && has('NO-SUPPLY')(s.alerts), `${so} is not confirmed with NO-SUPPLY yet`);
  try {
    // The link to the purchase order forms ~15 s after the order appears: the window must outlast it.
    const held = await holdsFor(page, 30_000, async () => (await freshAlertCodes(page, order.grid)).includes('NO-SUPPLY'));
    expect(held, `NO-SUPPLY never went away on ${so} — the window did not notice the late link to ${po}`).toBe(false);
  } finally {
    await restoreQuietly(order.restore, `the Sales Orders filter narrowed to ${so}`);
  }
});
