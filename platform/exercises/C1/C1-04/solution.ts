import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { accessToken, apiGet, openAuthenticatedApp } from '@utils/app';

const settingsRow = (page: Page) => page.locator('.user-settings.open .selection-row').filter({ hasText: 'Selected Role' });
const trigger = (page: Page) => page.locator('.fixed-shell-section__user-settings .trigger');

/**
 * Switch the session to `role`; returns the role it had before. The label flips first and the
 * token lands later, so this waits for the TOKEN to change, then for the app to boot again.
 */
async function switchRole(page: Page, role: string): Promise<string> {
  await trigger(page).click();
  const selected = settingsRow(page).locator('.selected-dropdown-item');
  const previous = (await selected.innerText()).trim();
  if (previous === role) {
    await trigger(page).click();
    return previous;
  }
  await selected.click();
  const option = settingsRow(page).locator('.dropdown-menu a').filter({ hasText: new RegExp(`^\\s*${role}\\s*$`) });
  await expect(option, `role "${role}" is not offered`).toHaveCount(1);

  const stale = await accessToken(page);
  // The rebooted app checks its session with the NEW token: wait for that call (set up before clicking).
  const rebooted = page.waitForResponse(
    async (r) => r.url().endsWith('/api/profile') && r.ok() && (await r.request().headerValue('authorization')) !== `Bearer ${stale}`,
    { timeout: 15_000 },
  );
  await option.click();
  await expect
    .poll(async () => {
      const now = await accessToken(page).catch(() => null); // the page reloads under us
      return !!now && now !== stale;
    }, { message: `switching to "${role}" never produced a new token`, timeout: 15_000 })
    .toBe(true);
  await rebooted;

  await expect(page.locator('app-main-navigation'), 'the app did not boot again after the switch').toBeVisible({ timeout: 15_000 });
  await trigger(page).click();
  await expect(settingsRow(page).locator('.selected-dropdown-item'), `the session did not settle on "${role}"`).toHaveText(role);
  await trigger(page).click();
  return previous;
}

test('a read-only user only gets the Sales Orders dashboard from the API', async ({ page }) => {
  await openAuthenticatedApp(page);
  const previous = await switchRole(page, 'Read Only Role');
  expect(previous).toBe('Super Role');

  const response = await apiGet(page, 'ops/dashboards');
  const names = ((await response.json()).value as { name: string }[]).map((d) => d.name);
  expect(names, 'the API call right after the switch still acted as the previous role').toEqual(['Sales Orders']);

  await switchRole(page, previous);
  const profile = await (await apiGet(page, 'profile')).json();
  expect(profile.role, 'the previous role was not restored').toBe('Super Role');
});
