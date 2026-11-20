import { expect, test } from '@fixtures';

test('submit the password with Enter', async ({ page }) => {
  await page.goto('/');
  await page.locator('#usernameInput').fill('learner');
  await page.getByRole('button', { name: 'Next' }).click();

  const password = page.locator('#passwordInput');
  await password.fill('practice@123');

  // TODO: this step has no buttons at all. Submit by pressing Enter in the password field instead.
  await page.getByRole('button', { name: 'Login', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
