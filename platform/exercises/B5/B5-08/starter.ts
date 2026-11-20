import { expect, test } from '@fixtures';

test('sign in again through the callback page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in again' }).click();

  // TODO: the callback page stays ~6.5 s — wait until the URL no longer contains auth-callback
  await expect(page).toHaveURL(/\/slow$/);

  await expect(page.locator('#signed-in')).toHaveText('Signed in as learner');
});
