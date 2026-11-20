import os from 'node:os';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

// One fixed path every test of this file can name (a real suite: `.auth/practice.json`).
const STATE_FILE = path.join(os.tmpdir(), 'mini-ops-b7-02-state.json');

test.describe.serial('sign in once, reuse the session', () => {
  test('sign in and save the session', async ({ page }) => {
    await page.goto('/');
    await signIn(page);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    // TODO 1: save the session into STATE_FILE (take `context` from the fixtures).
    console.log(`would save to ${STATE_FILE}`);
  });

  test.describe('with the saved session', () => {
    // TODO 2: every test in this describe starts from the saved file:   test.use({ storageState: ... });

    test('the workspace opens without the login form', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
      await expect(page.locator('#usernameInput')).toHaveCount(0);
    });

    test('the orders load with the saved session', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
      await page.getByRole('button', { name: 'Load orders' }).click();
      await expect(page.locator('#orders-table tbody tr')).toHaveCount(12);
    });
  });
});
