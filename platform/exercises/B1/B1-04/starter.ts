import { expect, test } from '@fixtures';

// TODO: keep a trace for this file even when the test passes: test.use({ trace: ... })

test('the home screen links to the dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the dashboard' })).toBeVisible();
});
