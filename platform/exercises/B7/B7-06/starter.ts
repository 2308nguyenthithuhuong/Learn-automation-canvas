import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

test('load the orders once the app is really signed in', async ({ page }) => {
  // TODO 1: before goto, start waiting for the first /api/ response whose REQUEST carries an
  //         'authorization' header and whose status is 200:
  //   const authenticated = page.waitForResponse((response) => ..., { timeout: 20_000 });

  await page.goto('/');
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible();

  // TODO 2: await it here, then print   first authenticated call: <its pathname>

  await page.getByRole('button', { name: 'Load orders' }).click();
  await expect(page.locator('#orders-table tbody tr')).toHaveCount(12);
});
