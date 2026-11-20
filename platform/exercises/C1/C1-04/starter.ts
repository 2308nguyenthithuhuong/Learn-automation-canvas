import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { accessToken, apiGet, openAuthenticatedApp } from '@utils/app';

const settingsRow = (page: Page) => page.locator('.user-settings.open .selection-row').filter({ hasText: 'Selected Role' });

/** Switch the session to `role`; returns the role it had before. */
async function switchRole(page: Page, role: string): Promise<string> {
  await page.locator('.fixed-shell-section__user-settings .trigger').click();
  const selected = settingsRow(page).locator('.selected-dropdown-item');
  const previous = (await selected.innerText()).trim();
  await selected.click();
  await settingsRow(page).locator('.dropdown-menu a').filter({ hasText: role }).click();
  // The label flips at once... but is that the moment the role really changed?
  await expect(selected).toHaveText(role);
  // TODO: wait for the NEW token (accessToken changes), then for the app to boot again,
  //       then check the picker label. Also: return early when `role` is already selected.
  void accessToken;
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
