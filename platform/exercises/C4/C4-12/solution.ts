import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { clickUntilNavigated, dismissOpenDialogs, openDashboardGrid, openRowContextActions, widget } from '@utils/grid';

automatedOn('practice-test');

test('go to the Users admin page after a step left a dialog open', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await test.step('an earlier step opened the action menu and never closed it', async () => {
    await openRowContextActions(page, grid, 0);
    await expect(page.locator('modal-container.action-menu')).toBeVisible();
  });

  await test.step('open Admin → Users', async () => {
    // The modal's backdrop covers the whole page: close whatever is left open before navigating.
    await dismissOpenDialogs(page);
    await expect(page.locator('modal-container'), 'a dialog is still open').toHaveCount(0);
    const admin = page.locator('app-main-navigation a[href$="/ops/admin/users"]');
    await clickUntilNavigated(page, admin, /\/ops\/admin\/users/);
    await expect(widget(page, 'Users'), 'the Users widget should be on the admin page').toBeVisible();
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
