import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addGridColumn, detailsPanelSubject, gridColumnNames, openDashboardGrid, openFirstRow, removeGridColumn, rowDetailValue } from '@utils/grid';

test('the Customer column shows the customer of the order', async ({ page }) => {
  test.setTimeout(20_000);
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await addGridColumn(page, grid, 'Customer');
  await page.waitForTimeout(2_000);
  expect(await gridColumnNames(grid)).toContain('Customer');

  await openFirstRow(page, grid);
  await expect(detailsPanelSubject(page)).toHaveText(/^SO-/, { timeout: 30_000 });
  const customer = await rowDetailValue(page, 'Customer');
  expect(customer).not.toBe('');

  await removeGridColumn(page, grid, 'Customer');
});
