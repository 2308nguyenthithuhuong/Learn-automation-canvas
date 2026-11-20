import { automatedOn, expect, significant, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import {
  actionDialog, actionFormLabels, actionFormOptions, chooseActionFormValue, fillActionFormField,
  openDashboardGrid, openRowActionViaContextMenu, tickActionFormCheckbox,
} from '@utils/grid';

automatedOn('practice-test');

/** Given: Submit, answer Yes, wait for the completion toast. */
async function submitAndWait(page: Page, toast: string): Promise<void> {
  await actionDialog(page).getByRole('button', { name: 'Submit' }).click();
  await page.locator('modal-container.confirm-dialog').getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator('#toast-container'), 'the action never reported completion').toContainText(toast, { timeout: 15_000 });
}

/** A date `days` from today, as the form wants it: YYYY-MM-DD. */
function inDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

test('move the requested date of SO-10001', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openRowActionViaContextMenu(page, grid, '#Action_change_delivery_date');

  expect(await actionFormLabels(page)).toEqual(['New Requested Date', 'Reason']);
  expect(await actionFormOptions(page, 'Reason'), 'the reasons the form offers').toEqual(['Customer request', 'Supply delay']);
  await fillActionFormField(page, 'New Requested Date', inDays(90));
  await chooseActionFormValue(page, 'Reason', 'Customer request');

  await submitAndWait(page, 'Change requested date has been applied to SO-10001');
  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});

test('tell the customer about SO-10001', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
  await openRowActionViaContextMenu(page, grid, '#Action_add_comment');

  await fillActionFormField(page, 'Comment', 'Customer informed by phone');
  await tickActionFormCheckbox(page, 'Visible to customer');

  await submitAndWait(page, 'Add comment has been applied to SO-10001');
  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
