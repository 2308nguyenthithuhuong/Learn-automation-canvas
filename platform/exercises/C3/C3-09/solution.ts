import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { widget } from '@utils/grid';

/** The grid's total row count from "Row a - b out of N"; throws when the table has no pagination bar. */
async function paginationTotal(scope: Locator): Promise<number> {
  await expect(scope, 'the widget is not on the page').toBeVisible({ timeout: 15_000 });
  const bar = scope.locator('.pagination__info');
  if ((await bar.count()) === 0) {
    throw new Error('this table has no pagination bar — count its rows another way (canvas pixels, API payload)');
  }
  // While rows are in flight the bar is empty: reading it now would say 0.
  await expect(bar.first(), 'the pagination bar never showed a total').toContainText(/out of \d+/, { timeout: 15_000 });
  const text = await bar.first().innerText();
  return Number(/out of (\d+)/.exec(text)?.[1]);
}

test('the SO grid holds 24 orders', async ({ page }) => {
  await openAuthenticatedApp(page);
  expect(await paginationTotal(widget(page, 'SO'))).toBe(24);
});

test('a table without pagination is an error, not 0 rows', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  await expect(paginationTotal(widget(page, 'Users'))).rejects.toThrow(/no pagination/);
});
