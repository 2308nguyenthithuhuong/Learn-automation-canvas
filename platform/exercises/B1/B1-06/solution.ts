import { expect, test } from '@fixtures';

test.use({ trace: 'retain-on-failure' });

test('the home screen has its title and URL', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Mini Ops — Home');
  await expect(page).toHaveURL(/\/home$/);
});

test('the home screen shows the heading and the navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();

  const navigation = page.locator('app-main-navigation');
  await expect(navigation.getByRole('link', { name: 'Home' })).toBeVisible();
  await expect(navigation.getByRole('link', { name: 'Dashboard' })).toBeVisible();
});
