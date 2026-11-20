import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, detailsPanelSubject, openDashboardGrid, openGridRow, openRowContextActions } from '@utils/grid';

automatedOn('practice-test');

test('remove the prioritization of SO-10004', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openGridRow(page, grid, 3);
  await expect(detailsPanelSubject(page), 'row 3 should be SO-10004').toHaveText('SO-10004');

  await openRowContextActions(page, grid, 3);
  await page.locator('modal-container.action-menu #Action_unmark_prioritized').click();
  const dialog = actionDialog(page);
  await expect(dialog, 'the action dialog should open').toBeVisible();

  // Submit is visible while the form is still loading, and a click then does NOTHING.
  // Wait for the spinner to go away first.
  await expect(dialog.locator('.action-layout__loading'), 'the form never finished loading').toHaveCount(0, { timeout: 15_000 });
  await dialog.getByRole('button', { name: 'Submit' }).click();

  const confirm = page.locator('modal-container.confirm-dialog');
  await expect(confirm, 'Submit should ask "Are you sure?"').toBeVisible();
  await confirm.getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator('#toast-container')).toContainText('Remove prioritization has been applied to SO-10004', { timeout: 15_000 });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
