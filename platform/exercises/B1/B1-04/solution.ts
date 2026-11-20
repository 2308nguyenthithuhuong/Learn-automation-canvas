import { expect, test } from '@fixtures';

test.use({ trace: 'on' });

test('the home screen links to the dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the dashboard' })).toBeVisible();
});
