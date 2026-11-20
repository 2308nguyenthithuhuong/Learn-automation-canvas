import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { totalRowCount, widget } from '@utils/grid';

/** The grid's total row count from "Row a - b out of N"; throws when the table has no pagination bar. */
async function paginationTotal(scope: Locator): Promise<number> {
  // TODO 1: wait for the widget to be visible
  // TODO 2: no `.pagination__info` at all → throw an error that says "no pagination"
  // TODO 3: wait until the bar shows /out of \d+/, then read N
  return totalRowCount(scope.page(), scope);
}

test('the SO grid holds 24 orders', async ({ page }) => {
  await openAuthenticatedApp(page);
  expect(await paginationTotal(widget(page, 'SO'))).toBe(24);
});

test('a table without pagination is an error, not 0 rows', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  await expect(paginationTotal(widget(page, 'Users'))).rejects.toThrow(/no pagination/);
});
