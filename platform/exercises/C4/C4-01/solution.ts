import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { findDashboard } from '@utils/dashboard';
import { soleGridWidget, totalRowCount, widget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('find the only grid widget of the Sales Orders dashboard', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');

  await test.step('read the dashboard definition from the API', async () => {
    const info = await findDashboard(page, 'Sales Orders');
    console.log(`Sales Orders widgets: ${info.widgetNames.join(', ')} | grids: ${info.tableWidgetNames.join(', ')}`);
    expect(info.tableWidgetNames, 'Sales Orders should have exactly one grid widget').toEqual(['Sales Order Items']);
  });

  await test.step('locate the grid and the KPI tile', async () => {
    const grid = await soleGridWidget(page, 'Sales Orders');
    await expect(grid.locator('.widget-header__title')).toHaveText('Sales Order Items');
    expect(await waitForGridBody(grid), 'the grid painted no rows').toBe(true);
    expect(await totalRowCount(page, grid), 'the curated filter leaves 20 rows').toBe(20);

    const kpi = widget(page, 'Prioritized');
    await expect(kpi, 'the KPI tile is a widget too, but not a grid').toBeVisible();
    await expect(kpi.locator('.pagination__info')).toHaveCount(0);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
