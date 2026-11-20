import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { findDashboard } from '@utils/dashboard';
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
    // TODO 1: switch with selectDashboard(page, 'Purchase Orders') (import it from '@utils/dashboard')
    expect(await renderedWidgets(page), 'the page should render the Purchase Orders widgets').toEqual(info.widgetNames);
    const grid = await soleGridWidget(page, 'Purchase Orders');
    expect(await waitForGridBody(grid)).toBe(true);
    expect(await totalRowCount(page, grid), 'Purchase Order Items has no filter: 8 rows').toBe(8);
  });

  await test.step('Sales Orders', async () => {
    // TODO 2: same for 'Sales Orders': read its definition, switch, compare the rendered widgets,
    //         then expect its grid to hold 20 rows.
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
