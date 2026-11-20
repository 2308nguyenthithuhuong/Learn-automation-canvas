// Self-check of the framework helpers in practice-kit/kit/utils against the Ops app.
// Run with: node scripts/kit-check.ts   (uses its own slot and port)
import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import {
  addGridColumn, addGridFilterRules, blockedRowActionLabels, canvasRowCount, captureApiPayloads, captureFeedRows, chooseActionFormValue,
  narrowToRow, openDashboardGrid, openDetailsTab, openRowActionViaContextMenu, readFilterRules, readRowAlerts, removeGridColumn,
  removeGridFilterRules, rowActionIds, rowDetailValue, servedColumnValues, submitRowAction, totalRowCount, widget,
} from '@utils/grid';
import { holdsFor } from '@utils/loading';
import { expectAlert, openOrderWhen, has } from '@utils/orders';
import { purchaseOrder, purchaseOrders, quantity, salesOrder, salesOrders } from '@utils/payloads';
import { Role, currentRole, switchRole } from '@utils/role';
import { publishMessages, runStamp } from '@utils/seed';

test.describe.configure({ mode: 'serial' });

test('shell, roles, dashboards, filters, columns, panel, actions', async ({ page }) => {
  test.setTimeout(180_000);
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page);
  expect(await currentRole(page)).toBe(Role.Super);

  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  expect(await totalRowCount(page, grid)).toBeGreaterThan(0);
  const rules = await readFilterRules(page, grid);
  expect(rules.map((r) => r.property)).toEqual(['Material Number']);

  const added = await addGridFilterRules(page, grid, [{ property: 'Plant', value: ['A310'] }]);
  expect(added).toEqual(['Plant']);
  await removeGridFilterRules(page, grid, added);
  expect((await readFilterRules(page, grid)).length).toBe(1);

  await addGridColumn(page, grid, 'Is Prioritized');
  await expect.poll(() => feed.rows().some((r) => 'is_prioritized' in r)).toBe(true);
  await removeGridColumn(page, grid, 'Is Prioritized');

  const { restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10002' }]);
  try {
    expect(await rowDetailValue(page, 'Sales Order Number')).toBe('SO-10002');
    expect(await rowDetailValue(page, 'Linked Purchase Order')).toBe('');
    await openDetailsTab(page, 'Alerts');
    expect((await readRowAlerts(page)).map((a) => a.code)).toContain('NO-SUPPLY');
    expect(await rowActionIds(page, grid)).toContain('Action_mark_prioritized');
    await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
    await chooseActionFormValue(page, 'Reason', 'Customer Escalation');
    await submitRowAction(page, /Mark as prioritized has been applied to SO-10002/);
  } finally {
    await restore();
  }
  expect((await readFilterRules(page, grid)).length).toBe(1);

  await switchRole(page, Role.ReadOnly);
  const roGrid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  expect(await rowActionIds(page, roGrid)).toEqual([]);
  expect((await blockedRowActionLabels(page, roGrid)).length).toBeGreaterThan(0);
  await switchRole(page, Role.Super);
});

test('admin pixel count and master data payloads', async ({ page }) => {
  const payload = captureApiPayloads(page);
  await openAuthenticatedApp(page, '/ops/admin/users');
  const users = widget(page, 'Users');
  await expect.poll(() => canvasRowCount(users), { timeout: 10_000 }).toBe(5);
  await page.goto('/ops/masterdata');
  await expect(widget(page, 'Waiting Stage').locator('.pagination__info')).toContainText('out of 14');
  expect(servedColumnValues(payload(), 'stage_name').length).toBe(14);
});

test('seeding, enrichment, linking and a negative hold', async ({ page }) => {
  test.setTimeout(180_000);
  const RUN = runStamp('kit');
  const so = `${RUN}1SOTST`;
  const po = `${RUN}1POTST`;
  const qty = quantity();
  await publishMessages([
    purchaseOrders(purchaseOrder({ purchaseOrderNumber: po, material: '102077', quantity: qty })),
    salesOrders(salesOrder({ salesOrderNumber: so, material: '102077', quantity: qty, confirmedQuantity: 0, createdDaysAgo: 20 })),
  ]);
  await openAuthenticatedApp(page);
  const order = await openOrderWhen(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: so },
    (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF', 'PEND-OVERDUE')(s.alerts), `${so} not pending with both alerts yet`);
  try {
    expectAlert(order.alerts, 'PEND-CONF', so);
    // stateWhen leaves the panel on its Alerts tab: rowDetailValues reads whichever tab is open.
    await openDetailsTab(page, 'Details');
    expect(await holdsFor(page, 3_000, async () => (await rowDetailValue(page, 'Sales Order Number')) === so)).toBe(true);
  } finally {
    await order.restore();
  }
});
