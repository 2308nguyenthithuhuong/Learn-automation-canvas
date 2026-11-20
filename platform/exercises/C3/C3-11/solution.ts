import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { canvasRowCount, widget } from '@utils/grid';

/** The row count once two reads `quietMs` apart agree on a non-zero value. */
async function settledRowCount(scope: Locator, { quietMs = 500, timeout = 15_000 } = {}): Promise<number> {
  const deadline = Date.now() + timeout;
  const seen: number[] = [await canvasRowCount(scope)];
  while (Date.now() < deadline) {
    await scope.page().waitForTimeout(quietMs);
    const current = await canvasRowCount(scope);
    const previous = seen[seen.length - 1];
    seen.push(current);
    // A blank canvas is "stable" too: 0 = 0 is not an answer.
    if (current === previous && current > 0) return current;
  }
  throw new Error(`the row count never settled on a non-zero value — reads: ${seen.join(', ')}`);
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
