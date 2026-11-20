import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { dashboardPicker } from '@utils/dashboard';
import { widget } from '@utils/grid';
import { Role, switchRole } from '@utils/role';

automatedOn('practice-test');

test('a read-only user lands on the Sales Orders dashboard', async ({ page, problems }) => {
  // The role is switched in the app's user settings, so the app must be open first.
  await openAuthenticatedApp(page);
  const previous = await switchRole(page, Role.ReadOnly);
  try {
    await test.step('Step 1: the default dashboard is Sales Orders', async () => {
      await expect(dashboardPicker(page).locator('button.dropdown-toggle')).toHaveText('Sales Orders');
      await expect(widget(page, 'Sales Order Items').locator('canvas')).toBeVisible({ timeout: 15_000 });
      await attachStepShot(page, 1, 'Sales Orders dashboard');
    });
  } finally {
    await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
  }
  expect(significant(problems.consoleErrors), 'console errors').toEqual([]);
  expect(significant(problems.pageErrors), 'uncaught page errors').toEqual([]);
  expect(significant(problems.failedResponses), 'failed HTTP responses').toEqual([]);
});
