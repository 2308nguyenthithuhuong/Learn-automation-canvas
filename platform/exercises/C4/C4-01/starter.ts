import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { totalRowCount, widget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('find the only grid widget of the Sales Orders dashboard', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');

  await test.step('read the dashboard definition from the API', async () => {
    // TODO 1: read the definition with findDashboard(page, 'Sales Orders'), log its widget names
    //         and expect tableWidgetNames to be exactly ['Sales Order Items'].
  });

  await test.step('locate the grid and the KPI tile', async () => {
    // TODO 2: "the first widget" is a guess, not a grid. Use soleGridWidget(page, 'Sales Orders').
    const grid = page.locator('app-widget-container').first();
    await expect(grid.locator('.widget-header__title')).toHaveText('Sales Order Items');
    expect(await waitForGridBody(grid), 'the grid painted no rows').toBe(true);
    expect(await totalRowCount(page, grid), 'the curated filter leaves 20 rows').toBe(20);

    // TODO 3: widget(page, 'Prioritized') is the KPI tile: expect it visible and without a .pagination__info.
    void widget;
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
