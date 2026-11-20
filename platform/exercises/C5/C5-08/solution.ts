import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { fillActionFormField, openDashboardGrid, openRowActionViaContextMenu, submitRowAction } from '@utils/grid';

automatedOn('practice-test');

test('comment on two orders in a row', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await test.step('comment on SO-10001', async () => {
    await openRowActionViaContextMenu(page, grid, '#Action_add_comment', 0);
    await fillActionFormField(page, 'Comment', 'Delivery confirmed with the warehouse');
    await submitRowAction(page, /Add comment has been applied to SO-10001/);
  });

  await test.step('comment on SO-10003', async () => {
    await openRowActionViaContextMenu(page, grid, '#Action_add_comment', 2);
    await fillActionFormField(page, 'Comment', 'Delivery confirmed with the warehouse');
    // submitRowAction first waits until the SO-10001 toasts are gone, so they cannot answer for this one.
    await submitRowAction(page, /Add comment has been applied to SO-10003/);
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
