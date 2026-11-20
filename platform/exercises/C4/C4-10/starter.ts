import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import type { Locator, Page } from '@playwright/test';
import { gridColumnNames, openDashboardGrid, removeGridColumn } from '@utils/grid';

automatedOn('practice-test');

/** Hand-made: opens Column options and adds `name` — every time it is called. */
async function addColumnEveryTime(page: Page, grid: Locator, name: string): Promise<void> {
  await grid.locator('.widget-header__menu').click();
  await grid.locator('.widget-menu .dropdown-item').filter({ hasText: 'Column options' }).click();
  const modal = page.locator('modal-container.column-options');
  await modal.getByRole('button', { name: 'Add column' }).click();
  await modal.locator('.column-row--new input').pressSequentially(name, { delay: 30 });
  await modal.locator('.typeahead-single__options--item__label').filter({ hasText: name }).click();
  await modal.getByRole('button', { name: 'Apply' }).click();
  await expect(modal).toHaveCount(0);
}

test('the Is Prioritized column is there exactly once', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  try {
    await test.step('make sure the column is there (setup)', async () => {
      // TODO: replace with addGridColumn — it does nothing when the column already exists.
      await addColumnEveryTime(page, grid, 'Is Prioritized');
    });

    await test.step('make sure the column is there (a later step asks again)', async () => {
      await addColumnEveryTime(page, grid, 'Is Prioritized');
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
