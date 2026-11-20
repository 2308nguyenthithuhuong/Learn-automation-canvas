import { expect, test, type APIResponse, type Page } from '@playwright/test';

/** The practice account every framework exercise signs in with. */
export const CREDENTIALS = { username: 'learner', password: 'practice@123' };

/** The runtime config the app publishes on `window` after boot. */
export type AppConfig = { apiBaseUrl: string; environment: string };

/** The bearer token the app keeps in sessionStorage after sign-in. */
export async function accessToken(page: Page): Promise<string> {
  const token = await page.evaluate(() => window.sessionStorage.getItem('mini-ops.token'));
  if (!token) throw new Error('No access token in sessionStorage — the app is not signed in.');
  return token;
}

/** Proof of authentication: a 2xx API response that carried a bearer token. Attach BEFORE navigating. */
export function watchAuthenticatedApi(page: Page): () => boolean {
  let seen = false;
  page.on('response', (response) => {
    if (seen || !response.url().includes('/api/') || !response.ok()) return;
    void response.request().headerValue('authorization').then((h) => { if (h) seen = true; }).catch(() => {});
  });
  return () => seen;
}

async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill(CREDENTIALS.username);
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill(CREDENTIALS.password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

/**
 * Open the Ops app signed in: navigate, sign in if the identity screen shows up, then wait until
 * the shell is booted AND an authenticated API call has succeeded — "rendered" is not
 * "authenticated". Reloads once if the app does not boot.
 */
export async function openAuthenticatedApp(page: Page, path = '/', timeout = 30_000): Promise<void> {
  const authenticated = watchAuthenticatedApi(page);
  const attempt = async () => {
    await page.goto(path);
    const login = page.locator('#usernameInput');
    const nav = page.locator('app-main-navigation');
    await expect(login.or(nav).first(), 'neither the sign-in form nor the app shell appeared').toBeVisible({ timeout });
    if (await login.isVisible()) await signIn(page);
    await expect(nav, 'the app shell never rendered').toBeVisible({ timeout });
    await expect.poll(authenticated, { message: 'no authenticated API call succeeded — the session is not valid', timeout }).toBe(true);
    await expect(page, 'the app is still on its auth-callback step').not.toHaveURL(/auth-callback/, { timeout });
  };
  try {
    await attempt();
  } catch (error) {
    console.warn(`[app] the app did not boot (${String(error).split('\n')[0]}) — reloading once`);
    test.info().setTimeout(test.info().timeout + timeout);
    await attempt();
  }
}

export async function readAppConfig(page: Page): Promise<AppConfig> {
  return page.evaluate(() => (window as unknown as { APP_CONFIG: AppConfig }).APP_CONFIG);
}

/** Authenticated GET against the app's API, e.g. `apiGet(page, 'ops/dashboards')`. */
export async function apiGet(page: Page, path: string): Promise<APIResponse> {
  const { apiBaseUrl } = await readAppConfig(page);
  return page.request.get(`${apiBaseUrl}${path}`, { headers: { Authorization: `Bearer ${await accessToken(page)}` } });
}

/** Authenticated POST/PUT against the app's API. */
export async function apiSend(page: Page, method: 'POST' | 'PUT', path: string, data: unknown): Promise<APIResponse> {
  const { apiBaseUrl } = await readAppConfig(page);
  return page.request.fetch(`${apiBaseUrl}${path}`, { method, data, headers: { Authorization: `Bearer ${await accessToken(page)}` } });
}
