import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openDashboardGrid, readFilterRules, setGridFilter, totalRowCount } from '@utils/grid';

automatedOn('practice-test');

test('open grids with the saved filter and with a filter of our own', async ({ page, problems }) => {
  await openAuthenticatedApp(page);

  await test.step("'keep': use the saved filter as it is", async () => {
    const started = Date.now();
    // "No extra rules" — or is it?
    const grid = await openDashboardGrid(page, [], 'Sales Orders');
    console.log(`first entry: ${Date.now() - started} ms`);
    expect(await totalRowCount(page, grid), 'the curated filter leaves 20 rows').toBe(20);
  });

  await test.step('rules: replace the Purchase Order Items filter, then put it back', async () => {
    // TODO 1: open 'Purchase Orders' with the rules [{ property: 'Plant', value: ['C100'] }],
    //         log the time, expect 'out of 2', and in a finally put its (empty) filter back.
    void restoreQuietly;
    void setGridFilter;
  });

  await test.step("'keep' again: the second entry skips the filter dialog", async () => {
    // TODO 2: re-open 'Sales Orders' with 'keep', log the time, expect 20 rows and one saved rule.
    void readFilterRules;
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
