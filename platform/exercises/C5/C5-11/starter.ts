import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { captureFeedRows, narrowToRow, rowDetailValue, type FilterRule, openDashboardGrid } from '@utils/grid';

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
  void grid;
  void feed;

  try {
    await test.step('Step 1: open the first eligible order', async () => {
      order = await rowDetailValue(page, 'Sales Order Number');
      console.log(`order under test: ${order}`);
      expect(await rowDetailValue(page, 'Is Prioritized'), `${order} should start unprioritized`).toBe('No');
      await attachStepShot(page, 1, 'eligible order opened');
    });

    await test.step('Step 2: show Is Prioritized in the grid', async () => {
      // TODO: add the 'Is Prioritized' column; poll the feed until the order's is_prioritized is 'No'.
    });

    await test.step('Step 3: mark it as prioritized', async () => {
      // TODO: right-click → '#Action_mark_prioritized', submit with submitActionTryingEachReason(page, ['Tender']),
      //       wait for "Mark as prioritized has been applied to <order>".
    });

    await test.step('Step 4: the panel and the feed say Yes', async () => {
      // TODO: the panel never refreshes by itself — re-open the row until 'Is Prioritized' is 'Yes' (panelWhen),
      //       and poll the feed until is_prioritized is 'Yes'.
      expect(await rowDetailValue(page, 'Is Prioritized'), `${order} should now be prioritized`).toBe('Yes');
    });

    await test.step('Step 5: remove the prioritization again', async () => {
      // TODO: '#Action_unmark_prioritized' + submitRowAction(page, /Remove prioritization has been applied to …/),
      //       then re-open the row until 'Is Prioritized' is 'No'.
    });
  } finally {
    // TODO: if the order is still prioritized → unmark it; if the column was added → remove it and wait
    //       for the grid; then restore the filter. Each in restoreQuietly.
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
