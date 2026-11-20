import fs from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

type StorageFile = { cookies: unknown[]; origins: { origin: string; localStorage: { name: string; value: string }[] }[] };

test('sign in once and save the session to a file', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sign in to Mini Ops' })).toBeVisible();
  await signIn(page);
  await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);

  const file = test.info().outputPath('.auth', 'practice.json');
  // TODO 1: save the context's cookies + localStorage into `file`:   await context.storageState({ path: file });
  // TODO 2: attach the file to the report, named 'storage state' (contentType 'application/json').

  const saved = JSON.parse(fs.readFileSync(file, 'utf-8')) as StorageFile;
  const keys = saved.origins.flatMap((origin) => origin.localStorage.map((entry) => entry.name));
  console.log('localStorage keys saved:', keys);
  expect(keys).toContain('mini-ops.remember');
});
