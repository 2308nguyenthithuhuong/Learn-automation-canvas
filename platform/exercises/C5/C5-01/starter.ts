import { automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, actionFormLabels, narrowToRow, openRowContextActions, openDashboardGrid } from '@utils/grid';
import { waitForDialogForm } from '@utils/loading';

automatedOn('practice-test');

test('open the prioritization action of SO-10002 by its id', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  await openDashboardGrid(page, 'keep', 'Sales Orders');
  const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10002' }]);
  try {
    // TODO: the test case spells the action "Mark as Prioritized"; the app may not.
    //       Open it by its id with openRowActionViaContextMenu(page, grid, '#Action_<id>') instead.
    await openRowContextActions(page, grid, 0);
    await page.getByRole('button', { name: 'Mark as Prioritized', exact: true }).click();
    await waitForDialogForm(actionDialog(page), 'Mark as Prioritized');

    await expect(actionDialog(page), 'the action dialog should be open').toBeVisible();
    expect(await actionFormLabels(page), 'the prioritization form').toEqual(['Reason', 'Comment']);
  } finally {
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }
  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
