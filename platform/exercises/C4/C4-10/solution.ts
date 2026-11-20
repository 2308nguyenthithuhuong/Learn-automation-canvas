import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addGridColumn, gridColumnNames, openDashboardGrid, removeGridColumn } from '@utils/grid';

automatedOn('practice-test');

test('the Is Prioritized column is there exactly once', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  try {
    await test.step('make sure the column is there (setup)', async () => {
      await addGridColumn(page, grid, 'Is Prioritized');
    });

    await test.step('make sure the column is there (a later step asks again)', async () => {
      // Idempotent: the column is already in Column options, so this closes the dialog unchanged.
      await addGridColumn(page, grid, 'Is Prioritized');
    });

    await test.step('the grid shows it once', async () => {
      const header = grid.locator('table.table-header th').filter({ hasText: 'Is Prioritized' });
      await expect(header, 'the column should not be duplicated').toHaveCount(1);
      console.log(`columns: ${(await gridColumnNames(grid)).join(', ')}`);
    });
  } finally {
    await restoreQuietly(() => removeGridColumn(page, grid, 'Is Prioritized'), 'the Is Prioritized column');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
