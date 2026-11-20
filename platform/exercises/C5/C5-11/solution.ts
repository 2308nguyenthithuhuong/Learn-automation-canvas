import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import {
  addGridColumn, captureFeedRows, escapeRegExp, narrowToRow, openRowActionViaContextMenu, panelWhen,
  removeGridColumn, rowDetailValue, submitActionTryingEachReason, submitRowAction, openDashboardGrid, type FilterRule,
} from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

/** Orders in production at plant B200: not prioritized, so they may be marked. */
const ELIGIBLE: FilterRule[] = [
  { property: 'Plant', value: ['B200'] },
  { property: 'Active Stage', value: ['In Production'] },
];

test('mark an order as prioritized, verify it, and take the prioritization back', async ({ page, problems }) => {
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  await openDashboardGrid(page, 'keep', 'Sales Orders');

  const { grid, restore } = await narrowToRow(page, 'Sales Orders', ELIGIBLE);
  let order = '';
  let columnAdded = false;
  let prioritized = false;
  const feedValue = (attribute: string) => feed.rows().find((r) => r.sales_order_number === order)?.[attribute];
  const unmark = async () => {
    await openRowActionViaContextMenu(page, grid, '#Action_unmark_prioritized');
    await submitRowAction(page, new RegExp(`Remove prioritization has been applied to ${escapeRegExp(order)}`));
    prioritized = false;
  };

  try {
    await test.step('Step 1: open the first eligible order', async () => {
      order = await rowDetailValue(page, 'Sales Order Number');
      console.log(`order under test: ${order}`);
      expect(await rowDetailValue(page, 'Is Prioritized'), `${order} should start unprioritized`).toBe('No');
      await attachStepShot(page, 1, 'eligible order opened');
    });

    await test.step('Step 2: show Is Prioritized in the grid', async () => {
      await addGridColumn(page, grid, 'Is Prioritized');
      columnAdded = true;
      await expect.poll(() => feedValue('is_prioritized'), { message: `the feed never sent is_prioritized for ${order}`, timeout: 15_000 }).toBe('No');
      await attachStepShot(page, 2, 'Is Prioritized column');
    });

    await test.step('Step 3: mark it as prioritized', async () => {
      await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
      const reason = await submitActionTryingEachReason(page, ['Tender']);
      prioritized = true;
      console.log(`prioritized ${order} with reason ${reason}`);
      await expect(page.locator('#toast-container')).toContainText(`Mark as prioritized has been applied to ${order}`, { timeout: 20_000 });
      await attachStepShot(page, 3, 'prioritization applied');
    });

    await test.step('Step 4: the panel and the feed say Yes', async () => {
      // The panel never refreshes by itself: panelWhen re-opens the row until the value shows.
      const values = await panelWhen(page, grid, (v) => v['Is Prioritized'] === 'Yes', `${order} is not prioritized on the panel yet`, 30_000);
      expect(values['Sales Order Number']).toBe(order);
      await expect.poll(() => feedValue('is_prioritized'), { message: 'the grid row never turned Yes', timeout: 15_000 }).toBe('Yes');
      await attachStepShot(page, 4, 'prioritized on the panel');
    });

    await test.step('Step 5: remove the prioritization again', async () => {
      await unmark();
      await panelWhen(page, grid, (v) => v['Is Prioritized'] === 'No', `${order} is still prioritized on the panel`, 30_000);
      await attachStepShot(page, 5, 'prioritization removed');
    });
  } finally {
    if (prioritized) await restoreQuietly(unmark, `the prioritization of ${order}`);
    if (columnAdded) {
      await restoreQuietly(async () => {
        await removeGridColumn(page, grid, 'Is Prioritized');
        await waitForGridBody(grid);
      }, 'the Is Prioritized column');
    }
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
