import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openDashboardGrid, readFilterRules, setGridFilter, totalRowCount } from '@utils/grid';

automatedOn('practice-test');

test('open grids with the saved filter and with a filter of our own', async ({ page, problems }) => {
  await openAuthenticatedApp(page);

  await test.step("'keep': use the saved filter as it is", async () => {
    const started = Date.now();
    const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
    console.log(`first entry ('keep'): ${Date.now() - started} ms`);
    expect(await totalRowCount(page, grid), 'the curated filter leaves 20 rows').toBe(20);
  });

  await test.step('rules: replace the Purchase Order Items filter, then put it back', async () => {
    const started = Date.now();
    const grid = await openDashboardGrid(page, [{ property: 'Plant', value: ['C100'] }], 'Purchase Orders');
    console.log(`with rules: ${Date.now() - started} ms`);
    try {
      await expect(grid.locator('.pagination__info'), 'two purchase orders are at plant C100').toContainText('out of 2');
    } finally {
      // That filter was empty before: an empty filter IS the original here.
      await restoreQuietly(() => setGridFilter(page, grid, []), 'the Purchase Order Items filter');
    }
  });

  await test.step("'keep' again: the second entry skips the filter dialog", async () => {
    const started = Date.now();
    const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
    console.log(`second entry ('keep'): ${Date.now() - started} ms`);
    expect(await totalRowCount(page, grid)).toBe(20);
    expect((await readFilterRules(page, grid)).length, 'the shared filter still has its one rule').toBe(1);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
