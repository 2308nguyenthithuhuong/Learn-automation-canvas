import { expect, test } from '@fixtures';

test('fill the username and the password', async ({ page }) => {
  await page.goto('/');
  const username = page.locator('#usernameInput');

  await username.fill('learner');
  await expect(username).toHaveValue('learner');

  await page.getByRole('button', { name: 'Next' }).click();
  const password = page.locator('#passwordInput');

  await password.fill('practice@123');

  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
