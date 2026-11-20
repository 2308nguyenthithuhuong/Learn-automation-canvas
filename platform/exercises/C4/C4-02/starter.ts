import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { dashboardPicker } from '@utils/dashboard';
import { openFirstRow, rowDetailValue, totalRowCount, widget } from '@utils/grid';

automatedOn('practice-test');

test('open the first sales order item of the Sales Orders dashboard', async ({ page, problems }) => {
  await openAuthenticatedApp(page);

  await test.step('switch to the Sales Orders dashboard', async () => {
    const toggle = dashboardPicker(page).locator('button.dropdown-toggle');
    await toggle.click();
    await dashboardPicker(page).locator('a.dropdown-item').filter({ hasText: 'Sales Orders' }).click();
    // The picker and the URL both say we are there...
    await expect(toggle).toHaveText('Sales Orders');
    await expect(page).toHaveURL(/dashboardId=dash-so/);
    // TODO: ...but is the dashboard really showing? Prove it and recover if it is not.
  });

  const grid = widget(page, 'Sales Order Items');

  await test.step('open the first row and read it', async () => {
    await openFirstRow(page, grid);
    expect(await rowDetailValue(page, 'Material Number'), 'the curated filter keeps 1020 materials only').toContain('1020');
  });

  await test.step('the grid still shows the curated rows', async () => {
    expect(await totalRowCount(page, grid), 'Sales Order Items should list 20 rows').toBe(20);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
