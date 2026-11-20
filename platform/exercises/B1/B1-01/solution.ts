import { expect, test } from '@fixtures';

test('the home screen welcomes the user', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});
