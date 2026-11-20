import { expect, test } from '@fixtures';

test('the home screen shows the welcome heading', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});

test('the navigation links to the dashboard', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/');
  const navigation = page.locator('app-main-navigation');
  await expect(navigation.getByRole('link', { name: 'Dashboard' })).toBeVisible();
});

test('the welcome text describes the app', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('small order-management application')).toBeVisible();
});
