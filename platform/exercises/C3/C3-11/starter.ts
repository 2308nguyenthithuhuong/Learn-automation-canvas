import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { canvasRowCount, widget } from '@utils/grid';

/** The row count once two reads `quietMs` apart agree on a non-zero value. */
async function settledRowCount(scope: Locator, { quietMs = 500, timeout = 15_000 } = {}): Promise<number> {
  // TODO: read, pause quietMs, read again — until two reads agree AND are not 0, or the deadline passes
  void quietMs; void timeout;
  return canvasRowCount(scope);
}

test('the users table settles on 8 rows', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  const count = await settledRowCount(widget(page, 'Users'));
  console.log(`users table: ${count} rows`);
  expect(count).toBe(8);
});

test('the wide users table settles on 7 rows above its scrollbar', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users?wideUsers=true');
  expect(await settledRowCount(widget(page, 'Users'))).toBe(7);
});
