import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { findDashboard, selectDashboard } from '@utils/dashboard';
import { soleGridWidget, totalRowCount } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

/** The widget titles the page renders right now, top to bottom. */
async function renderedWidgets(page: import('@playwright/test').Page): Promise<string[]> {
  return (await page.locator('.widget-header__title').allInnerTexts()).map((t) => t.trim());
}

test('switch dashboards and prove each switch held', async ({ page, problems }) => {
  await openAuthenticatedApp(page);

  await test.step('Purchase Orders', async () => {
    const info = await findDashboard(page, 'Purchase Orders');
    await selectDashboard(page, 'Purchase Orders');
    expect(await renderedWidgets(page), 'the page should render the Purchase Orders widgets').toEqual(info.widgetNames);
    const grid = await soleGridWidget(page, 'Purchase Orders');
    expect(await waitForGridBody(grid)).toBe(true);
    expect(await totalRowCount(page, grid), 'Purchase Order Items has no filter: 8 rows').toBe(8);
  });

  await test.step('Sales Orders', async () => {
    const info = await findDashboard(page, 'Sales Orders');
    await selectDashboard(page, 'Sales Orders');
    expect(await renderedWidgets(page), 'the page should render the Sales Orders widgets').toEqual(info.widgetNames);
    const grid = await soleGridWidget(page, 'Sales Orders');
    expect(await waitForGridBody(grid)).toBe(true);
    expect(await totalRowCount(page, grid), 'Sales Order Items keeps 20 rows').toBe(20);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
