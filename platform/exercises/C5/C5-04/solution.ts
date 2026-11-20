import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, actionFormLabels, openDashboardGrid, openRowContextActions } from '@utils/grid';
import { waitForDialogForm } from '@utils/loading';

automatedOn('practice-test');

test('comment on SO-10001 once the form has loaded', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await openRowContextActions(page, grid, 0);
  await page.locator('modal-container.action-menu #Action_add_comment').click();
  const dialog = actionDialog(page);
  await waitForDialogForm(dialog, 'Add comment');

  expect(await actionFormLabels(page), 'the comment form').toEqual(['Comment', 'Visible to customer']);
  await dialog.locator('.action-field[data-label="Comment"] input').fill('Checked by automation');
  await dialog.getByRole('button', { name: 'Submit' }).click();
  await page.locator('modal-container.confirm-dialog').getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator('#toast-container')).toContainText('Add comment has been applied to SO-10001', { timeout: 15_000 });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
