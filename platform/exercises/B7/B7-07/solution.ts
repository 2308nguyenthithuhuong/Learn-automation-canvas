import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { APIRequestContext, Browser, BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@fixtures';

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;
/** Everything a later test needs to start signed in. */
type SavedSession = { storageState: StorageState; sessionStorage: Record<string, string>; origin: string; expiresAt: number };

const SESSION_FILE = path.join(os.tmpdir(), 'mini-ops-b7-07-session.json');

/** The two-step sign-in (B3). */
async function signIn(page: Page): Promise<void> {
  await page.locator('#usernameInput').fill('learner');
  await page.locator('#submitUsernameButton').click();
  await page.locator('#passwordInput').fill('practice@123');
  await page.getByRole('button', { name: 'Login' }).click();
}

function readSaved(): SavedSession | undefined {
  if (!fs.existsSync(SESSION_FILE)) return undefined;
  try {
    return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8')) as SavedSession;
  } catch {
    return undefined;
  }
}

/** Worth reusing: not about to expire, AND the server still accepts the token. */
async function isStillValid(saved: SavedSession, request: APIRequestContext): Promise<boolean> {
  if (saved.expiresAt - Date.now() < 3_000) return false;
  const token = saved.sessionStorage['mini-ops.token'];
  const response = await request.get('/api/profile', { headers: { Authorization: `Bearer ${token}` } });
  return response.ok();
}

/** A mini login setup: reuse the saved session while it is valid, otherwise sign in and save it. */
async function ensureSession(browser: Browser, request: APIRequestContext): Promise<SavedSession> {
  const saved = readSaved();
  if (saved && (await isStillValid(saved, request))) {
    console.log('setup: reusing the saved session');
    return saved;
  }
  console.log('setup: signing in');
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto('/');
    await signIn(page);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/, { timeout: 15_000 });
    const entries = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
    const fresh: SavedSession = {
      storageState: await context.storageState(),
      sessionStorage: entries,
      origin: new URL(page.url()).origin,
      expiresAt: Number(entries['mini-ops.expiresAt']),
    };
    fs.writeFileSync(SESSION_FILE, JSON.stringify(fresh, null, 2));
    return fresh;
  } finally {
    await context.close();
  }
}

/** A new context that starts signed in: storageState, plus sessionStorage written back before the app runs. */
async function openSignedIn(browser: Browser, saved: SavedSession): Promise<Page> {
  const context = await browser.newContext({ storageState: saved.storageState });
  await context.addInitScript(({ origin, entries }) => {
    if (window.location.origin !== origin) return;
    for (const [key, value] of Object.entries(entries)) {
      if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, value);
    }
  }, { origin: saved.origin, entries: saved.sessionStorage });
  const page = await context.newPage();
  await page.goto('/');
  return page;
}

test.describe.serial('a session that renews itself', () => {
  test('setup: sign in or reuse the saved session', async ({ browser, request }) => {
    const saved = await ensureSession(browser, request);
    expect(saved.sessionStorage['mini-ops.token']).toMatch(/^tok_/);
    expect(saved.expiresAt).toBeGreaterThan(Date.now());
  });

  test('the workspace opens with the saved session', async ({ browser, request }) => {
    const saved = await ensureSession(browser, request);
    const page = await openSignedIn(browser, saved);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    await expect(page.locator('#usernameInput')).toHaveCount(0);
    await page.context().close();
  });

  test('an expired session is renewed by the setup', async ({ browser, request }) => {
    const old = readSaved();
    expect(old, 'the setup step has not saved a session').toBeDefined();

    // Wait for the session to run out (it lives 10 s here) — a condition, not a fixed sleep.
    await expect.poll(() => Date.now() > old!.expiresAt, { timeout: 20_000, intervals: [500] }).toBe(true);

    const stale = await openSignedIn(browser, old!);
    await expect(stale.getByRole('heading', { name: 'Sign in to Mini Ops' })).toBeVisible();
    await stale.context().close();

    const renewed = await ensureSession(browser, request);
    expect(renewed.expiresAt).toBeGreaterThan(Date.now());
    const page = await openSignedIn(browser, renewed);
    await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);
    await page.context().close();
  });
});
