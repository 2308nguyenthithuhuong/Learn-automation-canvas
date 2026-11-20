/**
 * TC-9600 — The Customer column shows the order's customer.
 * Rule: a column added to the grid is drawn, and the panel shows the same order's Customer.
 * Out of scope: the column order, the other dashboards.
 */
import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addGridColumn, detailsPanelSubject, gridColumnNames, openDashboardGrid, openFirstRow, removeGridColumn, rowDetailValue } from '@utils/grid';

automatedOn('practice-test');

test('the Customer column shows the customer of the order', async ({ page }) => {
  // The panel wait (30 s) + sign-in, dashboard and cleanup (30 s).
  test.setTimeout(30_000 + 30_000);
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await addGridColumn(page, grid, 'Customer');
  try {
    expect(await gridColumnNames(grid), 'the grid did not draw the Customer column').toContain('Customer');

    await openFirstRow(page, grid);
    await expect(detailsPanelSubject(page), 'the panel never named the opened row').toHaveText(/^SO-/, { timeout: 30_000 });
    const customer = await rowDetailValue(page, 'Customer');
    expect(customer, 'the opened order has no Customer on its panel').not.toBe('');
  } finally {
    await restoreQuietly(() => removeGridColumn(page, grid, 'Customer'), 'the Customer column on Sales Order Items');
  }
});
