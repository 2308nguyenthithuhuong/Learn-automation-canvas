import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { CREDENTIALS, apiGet } from '@utils/app';

/** Open the Ops app signed in and booted. */
async function openAuthenticatedApp(page: Page, path = '/'): Promise<void> {
  // TODO 1: start waiting for an /api/ response that carried an Authorization header (before goto)
  await page.goto(path);
  // TODO 2: wait for the sign-in form OR the app shell; sign in with CREDENTIALS if the form shows
  // TODO 3: wait for app-main-navigation, for the authenticated response, and for the URL to leave auth-callback
  void CREDENTIALS;
}

test('an API call right after opening the app is authenticated', async ({ page }) => {
  await openAuthenticatedApp(page);
  const response = await apiGet(page, 'profile');
  expect(response.status(), 'the profile call was not authenticated').toBe(200);
  expect((await response.json()).role).toBe('Super Role');
});

test('a deep link opens the requested screen after sign-in', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  await expect(page).toHaveURL(/\/ops\/admin\/users$/);
  await expect(page.locator('.widget-header__title')).toHaveText('Users');
});
