import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { CREDENTIALS, apiGet } from '@utils/app';

/** Open the Ops app signed in and booted. "Rendered" is not "authenticated": wait for a bearer call. */
async function openAuthenticatedApp(page: Page, path = '/'): Promise<void> {
  const attempt = async () => {
    const authenticated = page.waitForResponse(
      async (r) => r.url().includes('/api/') && r.ok() && !!(await r.request().headerValue('authorization')),
      { timeout: 30_000 },
    );
    authenticated.catch(() => {}); // a failed attempt must not leave an unhandled rejection behind
    await page.goto(path);
    const login = page.locator('#usernameInput');
    const nav = page.locator('app-main-navigation');
    await expect(login.or(nav).first(), 'neither the sign-in form nor the app shell appeared').toBeVisible({ timeout: 20_000 });
    if (await login.isVisible()) {
      await login.fill(CREDENTIALS.username);
      await page.locator('#submitUsernameButton').click();
      await page.locator('#passwordInput').fill(CREDENTIALS.password);
      await page.getByRole('button', { name: 'Login', exact: true }).click();
    }
    await expect(nav, 'the app shell never rendered').toBeVisible({ timeout: 20_000 });
    await authenticated;
    await expect(page, 'the app is stuck on its auth-callback step').not.toHaveURL(/auth-callback/, { timeout: 20_000 });
  };
  try {
    await attempt();
  } catch (error) {
    console.warn(`[app] the app did not boot (${String(error).split('\n')[0]}) — reloading once`);
    await attempt();
  }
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
