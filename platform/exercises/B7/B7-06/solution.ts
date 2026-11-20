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
  // Start listening BEFORE the actions that lead to the request.
  const authenticated = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname.startsWith('/api/') &&
      !!response.request().headers()['authorization'] &&
      response.status() === 200,
    { timeout: 20_000 },
  );

  await page.goto('/');
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible();

  const response = await authenticated;
  console.log(`first authenticated call: ${new URL(response.url()).pathname}`);

  await page.getByRole('button', { name: 'Load orders' }).click();
  await expect(page.locator('#orders-table tbody tr')).toHaveCount(12);
});
