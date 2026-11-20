/**
 * TC-9100 — A sales order is linked to its purchase order automatically; alerts and stage follow.
 * Rule: a free sales order and purchase order with the same material and quantity are linked by the
 *       system, which removes NO-SUPPLY; a goods issue on the linked purchase order moves the sales
 *       order to In Transit; a manual unlink brings NO-SUPPLY back and the order is never re-linked.
 * Out of scope: prioritization, the purchase order's own stages, other alert codes.
 */
import type { Locator } from '@playwright/test';
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import { waitForDashboardData } from '@utils/dashboard';
import {
  addGridColumn, captureFeedRows, chooseActionFormValue, expandRowDetailSections, fillActionFormField, gridColumnNames,
  openDetailsTab, openRowActionViaContextMenu, removeGridColumn, submitRowAction,
} from '@utils/grid';
import { holdsFor } from '@utils/loading';
import { expectAlert, expectNoAlert, findSeededOrder, has, stateWhen } from '@utils/orders';
import { goodsIssue, goodsIssues, purchaseOrder, purchaseOrders, quantity, salesOrder, salesOrders } from '@utils/payloads';
import { markSeeded, publishMessages, runStamp, seededAlready } from '@utils/seed';

automatedOn('practice-test');

const RUN = runStamp('c8-01');
const SO = `${RUN}1SOTST`;
const PO = `${RUN}1POTST`;
const MATERIAL = '102055';
const ADDED_COLUMN = 'Linked Purchase Order';
const BUDGET = { find: patience(90_000), link: patience(60_000), transit: patience(30_000), unlink: patience(30_000), hold: 20_000 };

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;
  const qty = quantity();
  await publishMessages([
    purchaseOrders(purchaseOrder({ purchaseOrderNumber: PO, material: MATERIAL, quantity: qty })),
    salesOrders(salesOrder({ salesOrderNumber: SO, material: MATERIAL, quantity: qty })),
  ]);
  markSeeded(RUN);
});

test('the sales order is linked, goes In Transit, and stays unlinked after a manual unlink', { tag: ['@case:9100', '@steps:1,2,3,4,5,6,7'] }, async ({ page, problems }) => {
  // Every wait below, in sequence, plus sign-in, the action and cleanup.
  test.setTimeout(BUDGET.find + BUDGET.link + BUDGET.transit + BUDGET.unlink + BUDGET.hold + 90_000);
  const feed = captureFeedRows(page);
  const feedRow = () => feed.rows().find((r) => r.sales_order_number === SO);
  await openAuthenticatedApp(page);

  let grid: Locator | undefined;
  let restoreFilter: (() => Promise<void>) | undefined;
  let columnAdded = false;
  try {
    await test.step('step 1 — the seeded sales order is on Sales Orders', async () => {
      const found = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO, timeout: BUDGET.find });
      grid = found.grid;
      restoreFilter = found.restore;
      await attachStepShot(page, 1, 'seeded sales order found');
    });

    await test.step('step 2 — confirmed, not linked yet, NO-SUPPLY', async () => {
      const state = await stateWhen(page, grid!, (s) => s.values['Active Stage'] === 'Order Confirmed' && has('NO-SUPPLY')(s.alerts), `${SO} is not confirmed with NO-SUPPLY yet`, BUDGET.transit);
      expect(state.values['Linked Purchase Order'], `${SO} was linked before the check could see it unlinked`).toBe('');
      expectAlert(state.alerts, 'NO-SUPPLY', SO);
      await attachStepShot(page, 2, 'no supply before linking');
    });

    await test.step('step 3 — the system links the purchase order and NO-SUPPLY goes away', async () => {
      const state = await stateWhen(page, grid!, (s) => s.values['Linked Purchase Order'] === PO && !has('NO-SUPPLY')(s.alerts), `${SO} is not linked to ${PO} without NO-SUPPLY yet`, BUDGET.link);
      expectNoAlert(state.alerts, ['NO-SUPPLY'], SO);
      await openDetailsTab(page, 'Details');
      await expandRowDetailSections(page);
      await attachStepShot(page, 3, 'linked purchase order');
    });

    await test.step('step 4 — a goods issue on the purchase order moves the sales order In Transit', async () => {
      await addGridColumn(page, grid!, ADDED_COLUMN);
      columnAdded = true;
      // The feed of a dashboard visited earlier stays open and keeps pushing the same rows WITHOUT
      // this column: reopen this dashboard on a fresh page so the capture holds only this grid's rows.
      feed.reset();
      await openAuthenticatedApp(page, page.url());
      await waitForDashboardData(page, 'Sales Orders');
      await publishMessages([goodsIssues(goodsIssue(PO))]);
      await expect
        .poll(() => `${feedRow()?.active_stage ?? '(no row)'} | ${feedRow()?.linked_purchase_order ?? '(not served)'}`, {
          message: `the feed never showed ${SO} In Transit and linked to ${PO}`,
          timeout: BUDGET.transit,
        })
        .toBe(`In Transit | ${PO}`);
      await attachStepShot(page, 4, 'in transit on the grid');
    });

    await test.step('step 5 — unlink the purchase order from the row actions', async () => {
      await openRowActionViaContextMenu(page, grid!, '#Action_unlink_purchase_order');
      await chooseActionFormValue(page, 'Reason', 'Wrong link');
      await fillActionFormField(page, 'Note', `capstone ${RUN}`);
      await submitRowAction(page, new RegExp(`Unlink purchase order has been applied to ${SO}`));
      await attachStepShot(page, 5, 'unlink applied');
    });

    await test.step('step 6 — unlinked, NO-SUPPLY is back, and it is not re-linked', async () => {
      const state = await stateWhen(page, grid!, (s) => s.values['Linked Purchase Order'] === '' && has('NO-SUPPLY')(s.alerts), `${SO} is not unlinked with NO-SUPPLY yet`, BUDGET.unlink);
      expectAlert(state.alerts, 'NO-SUPPLY', SO);
      await expect.poll(() => feedRow()?.linked_purchase_order, { message: `the feed still links ${SO}`, timeout: 10_000 }).toBe('');
      const held = await holdsFor(page, BUDGET.hold, async () => feedRow()?.linked_purchase_order === '');
      expect(held, `${SO} was linked again after a manual unlink`).toBe(true);
      await attachStepShot(page, 6, 'still unlinked');
    });
  } finally {
    if (columnAdded) await restoreQuietly(() => removeGridColumn(page, grid!, ADDED_COLUMN), `the ${ADDED_COLUMN} column on Sales Order Items`);
    if (restoreFilter) await restoreQuietly(restoreFilter, `the Sales Orders filter narrowed to ${SO}`);
  }

  await test.step('step 7 — the shared filter and columns are back', async () => {
    expect(await gridColumnNames(grid!), `the ${ADDED_COLUMN} column was not removed`).not.toContain(ADDED_COLUMN);
    await attachStepShot(page, 7, 'shared state restored');
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
