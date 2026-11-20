import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, chooseActionFormValue, confirmActionSubmit, openDashboardGrid, openRowActionViaContextMenu } from '@utils/grid';

automatedOn('practice-test');

test('prioritize SO-10002 after saying No once', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized', 1);
  await chooseActionFormValue(page, 'Reason', 'Customer Escalation');

  const dialog = actionDialog(page);
  const confirm = page.locator('modal-container.confirm-dialog');

  await test.step('No keeps the dialog open and runs nothing', async () => {
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await expect(confirm, 'Submit should ask "Are you sure?"').toBeVisible();
    await confirm.getByRole('button', { name: 'No' }).click();
    await expect(confirm).toHaveCount(0);
    await expect(dialog, 'after No the action dialog is still open').toBeVisible();
  });

  await test.step('Yes runs the action', async () => {
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await confirmActionSubmit(page);
    await expect(dialog, 'the dialog closes once the action is accepted').toHaveCount(0);
    await expect(page.locator('#toast-container')).toContainText('Mark as prioritized has been applied to SO-10002', { timeout: 15_000 });
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
