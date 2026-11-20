import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { chooseActionFormValue, openDashboardGrid, openRowActionViaContextMenu, submitRowAction } from '@utils/grid';

automatedOn('practice-test');

test('prioritize SO-10002 with the first reason the app accepts', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized', 1);

  // TODO: the test case says "Reason: Tender", but the app decides per order which reasons apply.
  //       Use submitActionTryingEachReason(page, ['Tender', 'Stock Shortage']) and log the result
  //       as `accepted reason: <reason>`.
  const reason = 'Tender';
  await chooseActionFormValue(page, 'Reason', reason);
  await submitRowAction(page, /Mark as prioritized has been applied to SO-10002/);
  console.log(`accepted reason: ${reason}`);

  await expect(page.locator('#toast-container'), 'the action never reported completion').toContainText('Mark as prioritized has been applied to SO-10002', { timeout: 20_000 });
  expect(reason, 'SO-10002 has no tender and is not pending confirmation').toBe('Customer Escalation');

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
