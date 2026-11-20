import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, chooseActionFormValue, openDashboardGrid, openRowActionViaContextMenu } from '@utils/grid';

automatedOn('practice-test');

test('prioritize SO-10002 after saying No once', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized', 1);
  await chooseActionFormValue(page, 'Reason', 'Customer Escalation');

  const dialog = actionDialog(page);
  const confirm = page.locator('modal-container.confirm-dialog');

  await test.step('No keeps the dialog open and runs nothing', async () => {
    // TODO 1: Submit, expect the confirmation, answer No, and expect the action dialog still open.
    void confirm;
  });

  await test.step('Yes runs the action', async () => {
    await dialog.getByRole('button', { name: 'Submit' }).click();
    // TODO 2: answer the confirmation with confirmActionSubmit(page), then expect the dialog to close.
    await expect(page.locator('#toast-container')).toContainText('Mark as prioritized has been applied to SO-10002', { timeout: 15_000 });
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
