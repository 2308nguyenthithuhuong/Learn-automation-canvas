import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { dashboardPicker, findDashboard } from '@utils/dashboard';
import { openFirstRow, rowDetailValue, totalRowCount, widget } from '@utils/grid';
import { holdsFor } from '@utils/loading';

automatedOn('practice-test');

test('open the first sales order item of the Sales Orders dashboard', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'Sales Order Items');

  await test.step('switch to the Sales Orders dashboard', async () => {
    const target = await findDashboard(page, 'Sales Orders');
    const toggle = dashboardPicker(page).locator('button.dropdown-toggle');
    await toggle.click();
    await dashboardPicker(page).locator('a.dropdown-item').filter({ hasText: 'Sales Orders' }).click();
    await expect(toggle).toHaveText('Sales Orders');
    await expect(page).toHaveURL(new RegExp(`dashboardId=${target.id}`));

    // Label and URL flip at once; the widgets are the truth. A late default load can repaint over
    // our choice, so the grid has to STAY for a few seconds — otherwise open the dashboard by id.
    const stayed = await holdsFor(page, 3_000, async () => (await grid.count()) === 1);
    if (!stayed) {
      console.log('the dashboard was switched back behind our back — reloading it by id');
      await page.goto(`/ops/dashboard?dashboardId=${target.id}`);
    }
    await expect(grid, 'the Sales Order Items grid is not on the page').toHaveCount(1, { timeout: 15_000 });
    expect(await holdsFor(page, 2_000, async () => (await grid.count()) === 1), 'the dashboard did not stay').toBe(true);
  });

  await test.step('open the first row and read it', async () => {
    await openFirstRow(page, grid);
    expect(await rowDetailValue(page, 'Material Number'), 'the curated filter keeps 1020 materials only').toContain('1020');
  });

  await test.step('the grid still shows the curated rows', async () => {
    expect(await totalRowCount(page, grid), 'Sales Order Items should list 20 rows').toBe(20);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
