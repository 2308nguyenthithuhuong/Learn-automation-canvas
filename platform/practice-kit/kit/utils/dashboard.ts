import { expect, type Locator, type Page } from '@playwright/test';
import { apiGet } from './app';
import { EMPTY_GRID, GRID_CANVAS, GRID_SKELETON } from './loading';

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type DashboardInfo = { id: string; name: string; widgetNames: string[]; tableWidgetNames: string[] };

/** Look a dashboard up by name over the API — the definition, not the picker label, is the truth. */
export async function findDashboard(page: Page, name: string): Promise<DashboardInfo> {
  const response = await apiGet(page, 'ops/dashboards');
  if (!response.ok()) throw new Error(`dashboard lookup failed: ${response.status()}`);
  const list = ((await response.json()) as { value: { id: string; name: string; widgets: { name: string; type: string }[] }[] }).value;
  const found = list.filter((d) => d.name === name);
  if (found.length !== 1) throw new Error(`Expected one dashboard named "${name}"; this role has: ${list.map((d) => d.name).join(', ') || 'none'}`);
  const d = found[0];
  return { id: d.id, name: d.name, widgetNames: d.widgets.map((w) => w.name), tableWidgetNames: d.widgets.filter((w) => w.type === 'TableWidget').map((w) => w.name) };
}

export function dashboardPicker(page: Page): Locator {
  return page.locator('.dashboard-overview__controls .dashboard-picker');
}

async function renderedWidgetNames(page: Page): Promise<string[]> {
  return (await page.locator('.widget-header__title').allInnerTexts()).map((t) => t.trim());
}

async function isShowing(page: Page, target: DashboardInfo): Promise<boolean> {
  if (new URL(page.url()).searchParams.get('dashboardId') !== target.id) return false;
  const rendered = await renderedWidgetNames(page);
  return rendered.length > 0 && rendered.every((t) => target.widgetNames.includes(t));
}

/** Rendered, and still rendered a few seconds later (a late default load can repaint over it). */
async function settles(page: Page, target: DashboardInfo, timeout: number): Promise<boolean> {
  try {
    await expect.poll(() => isShowing(page, target), { timeout, intervals: [300] }).toBe(true);
  } catch {
    return false;
  }
  const deadline = Date.now() + 3_000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(300);
    if (!(await isShowing(page, target))) return false;
  }
  return true;
}

/** Switch to a named dashboard and prove it landed; reload onto its id if the switch did not hold. */
export async function selectDashboard(page: Page, name: string): Promise<void> {
  const target = await findDashboard(page, name);
  if (!(await isShowing(page, target))) {
    const toggle = dashboardPicker(page).locator('button.dropdown-toggle');
    await expect(toggle, 'the dashboard picker never rendered').toBeVisible({ timeout: 15_000 });
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
    const item = dashboardPicker(page).locator('a.dropdown-item').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) });
    await expect(item, `no dashboard "${name}" in the picker`).toHaveCount(1, { timeout: 5_000 });
    await item.click();
    await expect(page).toHaveURL(new RegExp(`dashboardId=${target.id}`));
  }
  if (!(await settles(page, target, 8_000))) {
    await page.goto(`/ops/dashboard?dashboardId=${target.id}`);
    if (!(await settles(page, target, 15_000))) throw new Error(`Dashboard "${name}" never rendered. Showing: ${(await renderedWidgetNames(page)).join(', ')}`);
  }
}

/** Wait until the dashboard's grid widget painted rows or reported itself empty. */
export async function waitForDashboardData(page: Page, name: string, timeout = 30_000, gridName?: string): Promise<void> {
  const target = await findDashboard(page, name);
  const grid = gridName ?? target.tableWidgetNames[0];
  if (!grid) throw new Error(`Dashboard "${name}" has no grid widget.`);
  const scope = page.locator('app-widget-container').filter({ has: page.locator('.widget-header__title').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(grid)}\\s*$`) }) });
  await expect.poll(async () => {
    if (await scope.locator(GRID_SKELETON).count()) return 'loading';
    if (await scope.locator(GRID_CANVAS).count()) return 'painted';
    if (await scope.getByText(EMPTY_GRID).count()) return 'empty';
    return 'blank';
  }, { timeout, message: `dashboard "${name}" never finished loading` }).toMatch(/^(painted|empty)$/);
}
