import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

/** What the app puts on `window` once it has booted. */
type AppConfig = { apiBase: string; user: string; role: string; environment: string; features: string[] };
declare global {
  interface Window { APP_CONFIG?: AppConfig }
}

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

test('read the app config once the app has booted', async ({ page }) => {
  await page.goto('/');
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible();

  // Visible is not booted: wait for the config AND for content inside app-root.
  await page.waitForFunction(
    () => !!window.APP_CONFIG && (document.querySelector('app-root')?.childElementCount ?? 0) > 0,
    undefined,
    { timeout: 15_000 },
  );

  const config = await page.evaluate(() => window.APP_CONFIG);
  console.log('APP_CONFIG:', config);
  expect(config?.user).toBe('learner');
  expect(config?.apiBase).toBe('/api');
});
