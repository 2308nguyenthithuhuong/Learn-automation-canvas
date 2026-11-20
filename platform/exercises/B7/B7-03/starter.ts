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

const STATE_FILE = path.join(os.tmpdir(), 'mini-ops-b7-03-state.json');

test.describe.serial('a session kept only in sessionStorage', () => {
  test('sign in and save the session', async ({ page, context }) => {
    await page.goto('/');
    await signIn(page);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    const state = await context.storageState({ path: STATE_FILE });
    console.log('saved storage state:', JSON.stringify(state));
  });

  test.describe('with the saved session', () => {
    test.use({ storageState: STATE_FILE });

    // This test fails. Read the log: which page is the browser on when it gives up?
    test('the workspace opens', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    });
  });
});
