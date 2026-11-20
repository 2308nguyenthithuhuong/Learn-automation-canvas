import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { captureFeedRows, type FilterRule, openDashboardGrid } from '@utils/grid';

automatedOn('practice-test');

const ORDER_RULES: FilterRule[] = [
  { property: 'Plant', value: ['A301'] },
  { property: 'Active Stage', value: ['In Production'] },
];

test('the A301 order in production: customer from the panel, linked PO from the feed', async ({ page, problems }) => {
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  await openDashboardGrid(page, 'keep', 'Sales Orders');

  // TODO: narrowToRow(page, 'Sales Orders', ORDER_RULES) → { grid, restore }
  try {
    let order = '';

    await test.step('Step 1: find the order and read the panel', async () => {
      // TODO: read the order number from the panel (do not hard-code it), expect SO-10013,
      //       expect its Customer to be Fabrikam, then attachStepShot(page, 1, 'order found').
      expect(order, 'exactly one order is in production at A301').toBe('SO-10013');
    });

    await test.step('Step 2: add the Linked Purchase Order column and read it from the feed', async () => {
      // TODO: addGridColumn 'Linked Purchase Order', poll feed.rows() for the order's
      //       linked_purchase_order, log it, expect PO-20005, attachStepShot(page, 2, ...).
      void feed;
      void attachStepShot;
    });
  } finally {
    // TODO: remove the column (only if it was added), wait for the grid to reload,
    //       then restore the filter — each in restoreQuietly.
    void restoreQuietly;
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
