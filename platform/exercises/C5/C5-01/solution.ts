import { automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, actionFormLabels, narrowToRow, openRowActionViaContextMenu, openDashboardGrid } from '@utils/grid';

automatedOn('practice-test');

test('open the prioritization action of SO-10002 by its id', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  await openDashboardGrid(page, 'keep', 'Sales Orders');
  const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10002' }]);
  try {
    // Labels are wording and change; the button id `Action_<id>` is the contract.
    await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
    await expect(actionDialog(page), 'the action dialog should be open').toBeVisible();
    expect(await actionFormLabels(page), 'the prioritization form').toEqual(['Reason', 'Comment']);
  } finally {
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }
  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
