import { expect, test } from '@fixtures';

test('sign in with the Login button', async ({ page }) => {
  await page.goto('/');
  await page.locator('#usernameInput').fill('learner');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('#passwordInput').fill('practice@123');

  // The button has no `type` attribute, so an attribute selector cannot see it; its role and name can.
  await page.getByRole('button', { name: 'Login', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
