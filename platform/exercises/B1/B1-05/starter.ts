import { expect, test } from '@fixtures';

// This exercise runs with `--grep @smoke`. Right now no test has the tag, so nothing runs.

// TODO 1: tag this test with @smoke
test('the home screen shows the welcome heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});

// TODO 2: tag this test with @smoke
test('the navigation links to the dashboard', async ({ page }) => {
  await page.goto('/');
  const navigation = page.locator('app-main-navigation');
  await expect(navigation.getByRole('link', { name: 'Dashboard' })).toBeVisible();
});

// Leave this one untagged: it must not run.
test('the welcome text describes the app', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('small order-management application')).toBeVisible();
});
