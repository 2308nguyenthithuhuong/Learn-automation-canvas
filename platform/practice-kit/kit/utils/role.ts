import { expect, type Page } from '@playwright/test';
import { accessToken } from './app';

/** The roles the practice account may act as, spelled as the app spells them. */
export enum Role {
  Super = 'Super Role',
  ReadOnly = 'Read Only Role',
  Planner = 'Planner Role',
}

const PANEL = '.fixed-shell-section__user-settings';
const roleRow = (page: Page) => page.locator('.user-settings.open .selection-row').filter({ hasText: 'Selected Role' });

export async function openSettingsPanel(page: Page): Promise<void> {
  if (await page.locator('.user-settings.open').count()) return;
  await page.locator(`${PANEL} .trigger`).click();
  await expect(page.locator('.user-settings.open')).toBeVisible();
}

export async function closeSettingsPanel(page: Page): Promise<void> {
  if (!(await page.locator('.user-settings.open').count())) return;
  await page.locator(`${PANEL} .trigger`).click();
  await expect(page.locator('.user-settings.open')).toHaveCount(0);
}

/** The role the session is currently acting as. */
export async function currentRole(page: Page): Promise<string> {
  await openSettingsPanel(page);
  const value = (await roleRow(page).locator('.selected-dropdown-item').innerText()).trim();
  await closeSettingsPanel(page);
  return value;
}

/**
 * Switch to `name` and wait until it really took effect. The picker label flips first, the new
 * token lands later and the app reloads — so this waits for the TOKEN to change, then for the app
 * to boot again, then for the picker. Returns the previous role.
 */
export async function switchRole(page: Page, name: string): Promise<string> {
  await openSettingsPanel(page);
  const selected = roleRow(page).locator('.selected-dropdown-item');
  const previous = (await selected.innerText()).trim();
  if (previous === name) { await closeSettingsPanel(page); return previous; }
  await selected.click();
  const option = roleRow(page).locator('.dropdown-menu a').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
  try {
    await expect(option).toHaveCount(1, { timeout: 5_000 });
  } catch {
    const offered = await roleRow(page).locator('.dropdown-menu a').allInnerTexts();
    throw new Error(`Role "${name}" is not available. Offered: ${offered.join(', ')}`);
  }
  const stale = await accessToken(page).catch(() => null);
  await option.click();
  await expect.poll(async () => { const t = await accessToken(page).catch(() => null); return !!t && t !== stale; }, { message: `switching to "${name}" never produced a new token`, timeout: 15_000 }).toBe(true);
  await expect(page.locator('app-main-navigation')).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => currentRole(page), { message: `the session did not settle on "${name}"`, timeout: 15_000 }).toBe(name);
  return previous;
}
