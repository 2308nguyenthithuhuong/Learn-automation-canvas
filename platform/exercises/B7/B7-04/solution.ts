import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

type SavedSession = { origin: string; entries: Record<string, string> };
const SESSION_FILE = path.join(os.tmpdir(), 'mini-ops-b7-04-session.json');

/** Write the saved entries back into sessionStorage before the app's own scripts run. */
async function restoreSessionStorage(context: BrowserContext, saved: SavedSession): Promise<void> {
  await context.addInitScript(({ origin, entries }) => {
    if (window.location.origin !== origin) return;
    for (const [key, value] of Object.entries(entries)) {
      // Only if missing: never overwrite a newer token the app got itself.
      if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, value);
    }
  }, saved);
}

test.describe.serial('keep the sessionStorage session', () => {
  test('sign in and save sessionStorage', async ({ page }) => {
    await page.goto('/');
    await signIn(page);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);

    const entries = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
    expect(entries['mini-ops.token']).toMatch(/^tok_/);
    const saved: SavedSession = { origin: new URL(page.url()).origin, entries };
    fs.writeFileSync(SESSION_FILE, JSON.stringify(saved, null, 2));
  });

  test('the workspace opens with the restored session', async ({ page, context }) => {
    const saved = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8')) as SavedSession;
    await restoreSessionStorage(context, saved);
    await page.goto('/');
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    await expect(page.locator('#usernameInput')).toHaveCount(0);
  });

  test('a reload keeps the session', async ({ page, context }) => {
    const saved = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8')) as SavedSession;
    await restoreSessionStorage(context, saved);
    await page.goto('/');
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    await page.reload();
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
  });
});
