import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addGridColumn, captureFeedRows, detailsPanelSubject, narrowToRow, removeGridColumn, rowDetailValue, type FeedRow, type FilterRule, openDashboardGrid } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

const ORDER_RULES: FilterRule[] = [
  { property: 'Plant', value: ['A301'] },
  { property: 'Active Stage', value: ['In Production'] },
];

test('the A301 order in production: customer from the panel, linked PO from the feed', async ({ page, problems }) => {
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  await openDashboardGrid(page, 'keep', 'Sales Orders');

  const { grid, restore } = await narrowToRow(page, 'Sales Orders', ORDER_RULES);
  let columnAdded = false;
  try {
    let order = '';

    await test.step('Step 1: find the order and read the panel', async () => {
      order = await rowDetailValue(page, 'Sales Order Number');
      await expect(detailsPanelSubject(page)).toHaveText(order);
      expect(order, 'exactly one order is in production at A301').toBe('SO-10013');
      expect(await rowDetailValue(page, 'Customer'), `customer of ${order}`).toBe('Fabrikam');
      await attachStepShot(page, 1, 'order found');
    });

    await test.step('Step 2: add the Linked Purchase Order column and read it from the feed', async () => {
      await addGridColumn(page, grid, 'Linked Purchase Order');
      columnAdded = true;
      let row: FeedRow | undefined;
      await expect
        .poll(() => {
          row = feed.rows().find((r) => r.sales_order_number === order && 'linked_purchase_order' in r);
          return !!row;
        }, { message: `the feed never sent ${order} with linked_purchase_order`, timeout: 15_000 })
        .toBe(true);
      console.log(`${order}: linked purchase order ${row!.linked_purchase_order}`);
      expect(row!.linked_purchase_order, `${order} should be linked`).toBe('PO-20005');
      await attachStepShot(page, 2, 'linked purchase order column');
    });
  } finally {
    if (columnAdded) {
      await restoreQuietly(async () => {
        await removeGridColumn(page, grid, 'Linked Purchase Order');
        await waitForGridBody(grid);
      }, 'the Linked Purchase Order column');
    }
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
