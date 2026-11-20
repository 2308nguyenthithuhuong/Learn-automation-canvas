import { patience } from '@env';
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { dashboardPicker } from '@utils/dashboard';
import { detailsPanelSubject, openFirstRow, widget } from '@utils/grid';
import { Role, switchRole } from '@utils/role';

automatedOn('practice-test');

test('a read-only user lands on Sales Orders and opens the first order', async ({ page, problems }) => {
  const grid = widget(page, 'Sales Order Items');

  await openAuthenticatedApp(page);
  const previous = await switchRole(page, Role.ReadOnly);
  try {
    await test.step('Step 1: the default dashboard is Sales Orders', async () => {
      await expect(dashboardPicker(page).locator('button.dropdown-toggle'), 'a read-only user should land on Sales Orders').toHaveText('Sales Orders', { timeout: patience(15_000) });
      await expect(grid.locator('canvas'), 'the Sales Order Items grid never painted').toBeVisible({ timeout: patience(15_000) });
      await attachStepShot(page, 1, 'Sales Orders dashboard');
    });

    await test.step('Step 2: the first order opens', async () => {
      await openFirstRow(page, grid);
      await expect(detailsPanelSubject(page), 'the first row should be SO-10001').toHaveText('SO-10001');
      await attachStepShot(page, 2, 'first order opened');
    });
  } finally {
    await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
  }

  expect(significant(problems.consoleErrors), 'console errors').toEqual([]);
  expect(significant(problems.pageErrors), 'uncaught page errors').toEqual([]);
  expect(significant(problems.failedResponses), 'failed HTTP responses').toEqual([]);
});
