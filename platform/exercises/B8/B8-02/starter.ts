import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** The value stored under `key` in the page's sessionStorage, or null. */
async function readSession(page: Page, key: string): Promise<string | null> {
  // TODO: run sessionStorage.getItem(...) in the browser, passing `key` as the evaluate argument
  return null;
}

test('read the session from sessionStorage', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.feed-session')).toHaveText('Signed in as learner');

  const token = await readSession(page, 'mini-ops.token');
  const user = await readSession(page, 'mini-ops.user');
  expect(token).toMatch(/^tok_\w+$/);
  expect(user).toBe('learner');
});
