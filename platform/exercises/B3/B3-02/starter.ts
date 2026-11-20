import { expect, test } from '@fixtures';

test('fill the username and the password', async ({ page }) => {
  await page.goto('/');
  const username = page.locator('#usernameInput');

  // TODO 1: fill "learner" into the username field and check its value

  await page.getByRole('button', { name: 'Next' }).click();
  const password = page.locator('#passwordInput');

  // TODO 2: fill "practice@123" into the password field

  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
