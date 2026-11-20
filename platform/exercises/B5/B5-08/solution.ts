import { expect, test } from '@fixtures';

test('sign in again through the callback page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in again' }).click();

  await expect(page).toHaveURL(/auth-callback/);
  // Wait until we have LEFT the callback page (navigationTimeout, 15 s).
  await page.waitForURL((url) => !url.pathname.includes('auth-callback'));

  await expect(page.locator('#signed-in')).toHaveText('Signed in as learner');
});
