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

    // The proof: the token is in sessionStorage, and storageState does not carry it.
    const token = await page.evaluate(() => sessionStorage.getItem('mini-ops.token'));
    expect(token).toMatch(/^tok_/);
    expect(JSON.stringify(state)).not.toContain(token!);
  });

  test.describe('with the saved session', () => {
    test.use({ storageState: STATE_FILE });

    test('the workspace opens', async ({ page }) => {
      await page.goto('/');
      // The saved state cannot sign us in here: fall back to signing in, and say why.
      await expect(page.getByRole('heading', { name: 'Sign in to Mini Ops' })).toBeVisible();
      console.log('session not restored: the token lives in sessionStorage, which storageState does not keep');
      await signIn(page);
      await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    });
  });
});
