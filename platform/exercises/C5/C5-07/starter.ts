import { automatedOn, expect, significant, test } from '@fixtures';
import type { Locator, Page } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, chooseActionFormValue, openDashboardGrid, openRowActionViaContextMenu } from '@utils/grid';

automatedOn('practice-test');

/** Mark the order on `row` as prioritized with `reason`. */
async function prioritize(page: Page, grid: Locator, row: number, reason: string): Promise<void> {
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized', row);
  await chooseActionFormValue(page, 'Reason', reason);
  await actionDialog(page).getByRole('button', { name: 'Submit' }).click();
  // "Some actions skip the confirmation" — so do not wait long for it.
  await page.locator('modal-container.confirm-dialog').getByRole('button', { name: 'Yes' }).click({ timeout: 2_000 }).catch(() => {});
  await expect(page.locator('#toast-container'), 'the action should report completion').toContainText(/has been applied/, { timeout: 15_000 });
}

test('prioritize the first two sales orders for the tender', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  await test.step('SO-10001', async () => {
    await prioritize(page, grid, 0, 'Tender');
  });

  await test.step('SO-10002', async () => {
    await prioritize(page, grid, 1, 'Tender');
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
