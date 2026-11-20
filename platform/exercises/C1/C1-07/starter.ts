import { expect, restoreQuietly, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { openSettingsPanel } from '@utils/role';

const settingsRow = (page: Page, label: string) => page.locator('.user-settings.open .selection-row').filter({ hasText: label });

/** Put the user's preferences back. This version of the app no longer has the button: it always fails. */
async function resetPreferences(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Reset preferences' }).click({ timeout: 2_000 });
}

async function checkTimeZone(page: Page): Promise<void> {
  await openSettingsPanel(page);
  try {
    await expect(settingsRow(page, 'Time Zone'), 'the user should work in CET').toContainText('CET', { timeout: 2_000 });
  } finally {
    // TODO: a failing cleanup must not replace the real error — use restoreQuietly
    await resetPreferences(page);
  }
}

async function checkSelectedRole(page: Page): Promise<void> {
  await openSettingsPanel(page);
  try {
    await expect(settingsRow(page, 'Selected Role')).toContainText('Super Role');
  } finally {
    // TODO: same here
    await resetPreferences(page);
  }
}

test('the reported error is the real failure, not the cleanup', async ({ page }) => {
  await openAuthenticatedApp(page);
  const error = await checkTimeZone(page).then(() => undefined, (e: unknown) => e);
  expect(error, 'checkTimeZone should fail: the time zone is UTC').toBeDefined();
  expect(String(error), 'the error that reached the test is not the time-zone failure').toContain('the user should work in CET');
});

test('a failing cleanup does not fail a passing check', async ({ page }) => {
  await openAuthenticatedApp(page);
  await expect(checkSelectedRole(page)).resolves.toBeUndefined();
});
void restoreQuietly;
