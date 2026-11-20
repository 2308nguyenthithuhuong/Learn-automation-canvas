/**
 * TC-9200 — A planner escalates an order: prioritize it, then leave a comment for the team.
 * Rule: "Mark as prioritized" with a valid reason sets Is Prioritized = Yes; "Add comment" stores the
 *       comment on the order; both report completion with a toast naming the order.
 * Out of scope: the Tender rule (even order numbers), customer-visible comments, other roles.
 */
import type { Locator, Page } from '@playwright/test';
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import {
  addGridColumn,
  chooseActionFormValue,
  detailsPanel,
  detailsPanelSubject,
  fillActionFormField,
  gridColumnNames,
  narrowToRow,
  openDashboardGrid,
  openDetailsTab,
  openFirstRow,
  openRowActionViaContextMenu,
  panelWhen,
  removeGridColumn,
  rowDetailValue,
  submitRowAction,
} from '@utils/grid';

automatedOn('practice-test');

/** An existing, confirmed, not prioritized order with an even number (so Tender would be refused). */
const ORDER = 'SO-10002';
const DASHBOARD = 'Sales Orders';
const ADDED_COLUMN = 'Is Prioritized';
const REASON = 'Customer Escalation';
const COMMENT = 'Escalated by the planner after the customer called';

/** Waits this spec owns, in the order they run. */
const BUDGET = {
  prioritized: patience(30_000),
  unmarked: patience(30_000),
};

/** The completion toast of an action on ORDER. */
const applied = (label: string) => new RegExp(`${label} has been applied to ${ORDER}`);

/** The comments of the open panel, read from its Comments tab once the panel has loaded. */
async function panelComments(page: Page): Promise<string[]> {
  await expect(detailsPanel(page).locator('.details-panel__skeleton'), 'the panel never finished loading').toHaveCount(0, { timeout: 10_000 });
  await openDetailsTab(page, 'Comments');
  const list = detailsPanel(page).locator('ul.comments li, .noComments');
  await expect(list.first(), 'the Comments tab painted nothing').toBeVisible({ timeout: 10_000 });
  return (await detailsPanel(page).locator('ul.comments li').allInnerTexts()).map((t) => t.trim());
}

/** Is Prioritized on the panel, re-reading the row until it reads `value`. */
async function waitForPrioritized(page: Page, grid: Locator, value: 'Yes' | 'No', timeout: number): Promise<void> {
  await openDetailsTab(page, 'Details');
  await panelWhen(page, grid, (v) => v['Is Prioritized'] === value, `${ORDER} is not Is Prioritized = ${value} yet`, timeout);
}

test('a planner prioritizes an order and comments on it', { tag: ['@case:9200', '@steps:1,2,3,4,5'] }, async ({ page, problems }) => {
  test.setTimeout(BUDGET.prioritized + BUDGET.unmarked + 90_000);
  await openAuthenticatedApp(page);

  // ---------- step 1: narrow the shared grid to the order ----------
  const { grid, restore } = await test.step('step 1 — narrow Sales Orders to the order', async () => {
    await openDashboardGrid(page, 'keep', DASHBOARD);
    const narrowed = await narrowToRow(page, DASHBOARD, [{ property: 'Sales Order Number', value: ORDER }]);
    await expect(detailsPanelSubject(page), `the panel did not open ${ORDER}`).toHaveText(ORDER);
    await attachStepShot(page, 1, 'order narrowed');
    return narrowed;
  });

  let columnAdded = false;
  let prioritized = false;
  try {
    // ---------- step 2: show the prioritization on the grid ----------
    await test.step('step 2 — add the Is Prioritized column', async () => {
      await addGridColumn(page, grid, ADDED_COLUMN);
      columnAdded = true;
      expect(await gridColumnNames(grid), `the grid did not draw the ${ADDED_COLUMN} column`).toContain(ADDED_COLUMN);
      await openFirstRow(page, grid);
      const key = await rowDetailValue(page, 'Sales Order Number');
      expect(key, 'the narrowed grid opened another order').toBe(ORDER);
      await attachStepShot(page, 2, 'column added');
    });

    // ---------- step 3: prioritize ----------
    await test.step('step 3 — mark the order as prioritized', async () => {
      await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
      await chooseActionFormValue(page, 'Reason', REASON);
      await submitRowAction(page, applied('Mark as prioritized'));
      prioritized = true;
      await waitForPrioritized(page, grid, 'Yes', BUDGET.prioritized);
      expect(await rowDetailValue(page, 'Prioritized Reason'), `${ORDER} kept another reason`).toBe(REASON);
      await attachStepShot(page, 3, 'order prioritized');
    });

    // ---------- step 4: comment ----------
    await test.step('step 4 — leave a comment for the team', async () => {
      await openRowActionViaContextMenu(page, grid, '#Action_add_comment');
      await fillActionFormField(page, 'Comment', COMMENT);
      // submitRowAction waits out the previous action's toasts first: they name the same order.
      await submitRowAction(page, applied('Add comment'));
      await openFirstRow(page, grid);
      const comments = await panelComments(page);
      expect(comments.some((c) => c.startsWith(COMMENT)), `${ORDER} has no comment "${COMMENT}" — it has: ${comments.join(' | ') || '(none)'}`).toBe(true);
      await attachStepShot(page, 4, 'comment saved');
    });
  } finally {
    // ---------- step 5: put everything back, even after a failure ----------
    if (prioritized) {
      await restoreQuietly(async () => {
        await openRowActionViaContextMenu(page, grid, '#Action_unmark_prioritized');
        await submitRowAction(page, applied('Remove prioritization'));
        await waitForPrioritized(page, grid, 'No', BUDGET.unmarked);
      }, `the prioritization of ${ORDER}`);
    }
    if (columnAdded) await restoreQuietly(() => removeGridColumn(page, grid, ADDED_COLUMN), `the ${ADDED_COLUMN} column on Sales Order Items`);
    await restoreQuietly(restore, `the ${DASHBOARD} filter narrowed to ${ORDER}`);
  }

  await test.step('step 5 — the shared grid is back to how it was', async () => {
    expect(await gridColumnNames(grid), `the ${ADDED_COLUMN} column is still on the shared grid`).not.toContain(ADDED_COLUMN);
    await attachStepShot(page, 5, 'shared grid restored');
  });

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
