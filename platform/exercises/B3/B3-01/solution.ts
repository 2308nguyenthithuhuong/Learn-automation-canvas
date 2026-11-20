import { expect, test } from '@fixtures';

test('sign in through the two-step login', async ({ page }) => {
  await page.goto('/');

  await page.locator('#usernameInput').fill('learner');

  await page.getByRole('button', { name: 'Next' }).click();

  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
