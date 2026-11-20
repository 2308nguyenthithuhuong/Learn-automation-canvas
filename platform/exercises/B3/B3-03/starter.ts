import { expect, test } from '@fixtures';

test('sign in with the Login button', async ({ page }) => {
  await page.goto('/');
  await page.locator('#usernameInput').fill('learner');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('#passwordInput').fill('practice@123');

  // This times out. Read the log, then find the Login button the way a user sees it.
  await page.locator('[type=submit]').click();

  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
