import { automatedOn, expect, significant, test } from '@fixtures';
import type { Locator, Page } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, chooseActionFormValue, confirmActionSubmit, openDashboardGrid, openRowActionViaContextMenu } from '@utils/grid';

automatedOn('practice-test');

/** Mark the order on `row` (which must be `order`) as prioritized with `reason`. */
async function prioritize(page: Page, grid: Locator, row: number, order: string, reason: string): Promise<void> {
  // A toast lives for seconds: the previous action's "has been applied" must not answer for this one.
  await expect(page.locator('#toast-container > *'), 'old toasts are still on screen').toHaveCount(0, { timeout: 15_000 });
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized', row);
  await chooseActionFormValue(page, 'Reason', reason);
  await actionDialog(page).getByRole('button', { name: 'Submit' }).click();
  await confirmActionSubmit(page);
  // Name the order: only THIS action's completion toast can match.
  await expect(page.locator('#toast-container'), `${order} was never prioritized`).toContainText(`Mark as prioritized has been applied to ${order}`, { timeout: 15_000 });
}

test('prioritize the first two sales orders for the tender', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await test.step('SO-10001', async () => {
    await prioritize(page, grid, 0, 'SO-10001', 'Tender');
  });

  await test.step('SO-10002', async () => {
    // "Tender" is refused on SO-10002 (the dialog says why); an escalation is accepted.
    await prioritize(page, grid, 1, 'SO-10002', 'Customer Escalation');
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
