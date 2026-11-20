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
  // TODO 2: await context.addInitScript(({ origin, entries }) => { ... }, saved);
  //   inside (it runs IN THE PAGE): return unless window.location.origin === origin;
  //   for each [key, value] of Object.entries(entries): sessionStorage.setItem(key, value)
  //   — only when sessionStorage.getItem(key) === null.
  console.log(`would restore ${Object.keys(saved.entries).length} entries into ${context.pages().length} page(s)`);
}

test.describe.serial('keep the sessionStorage session', () => {
  test('sign in and save sessionStorage', async ({ page }) => {
    await page.goto('/');
    await signIn(page);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);

    // TODO 1: read every sessionStorage entry IN THE PAGE:
    //   const entries = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
    const entries: Record<string, string> = {};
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
