import { expect, type Locator, type Page } from '@playwright/test';
import { patience } from '../env';
import { restoreQuietly } from '../fixtures';
import { narrowToRow, openDashboardGrid, openDetailsTab, openFirstRow, readRowAlerts, rowDetailValue, rowDetailValues, type RowAlert } from './grid';

/** The alerts of the Ops app as the Alerts tab prints them. */
export const ALERT = {
  'PEND-CONF': { severity: 'Info', description: 'Pending confirmation' },
  'PEND-OVERDUE': { severity: 'Medium', description: 'Pending confirmation is overdue' },
  'NO-SUPPLY': { severity: 'High', description: 'No supply is linked to the sales order' },
  'DUE-SOON': { severity: 'Medium', description: 'Requested delivery date is less than one month away' },
  PRIORITIZED: { severity: 'Info', description: 'The order is prioritized' },
} as const;
export type AlertCode = keyof typeof ALERT;

export const describeAlerts = (alerts: RowAlert[]): string => alerts.map((a) => `${a.code} (${a.severity})`).join(', ') || '(none)';

/** A predicate: every one of `codes` is on the tab. */
export const has = (...codes: AlertCode[]) => (alerts: RowAlert[]): boolean => codes.every((c) => alerts.some((a) => a.code === c));

/** Assert `code` is on the tab with the severity and wording the app defines. */
export function expectAlert(alerts: RowAlert[], code: AlertCode, order: string): void {
  const alert = alerts.find((a) => a.code === code);
  expect(alert, `${order}: no ${code} on the Alerts tab — it holds ${describeAlerts(alerts)}`).toBeDefined();
  expect(alert!.severity, `${order}: ${code} severity`).toBe(ALERT[code].severity);
  expect(alert!.description, `${order}: ${code} wording`).toBe(ALERT[code].description);
}

/** Assert none of `codes` is on the tab (only meaningful on a read a positive check anchored). */
export function expectNoAlert(alerts: RowAlert[], codes: AlertCode[], order: string): void {
  const present = codes.filter((c) => alerts.some((a) => a.code === c));
  expect(present, `${order}: ${present.join(', ')} still on the Alerts tab — it holds ${describeAlerts(alerts)}`).toEqual([]);
}

/**
 * Find a seeded order on a dashboard: keep re-entering the grid and narrowing the shared filter to
 * it until it shows up (seeding takes a while), then check the opened row really is that order.
 */
export async function findSeededOrder(page: Page, { dashboard, keyField, value, timeout = 90_000 }: { dashboard: string; keyField: string; value: string; timeout?: number }): Promise<{ grid: Locator; restore: () => Promise<void> }> {
  let found: { grid: Locator; restore: () => Promise<void> } | undefined;
  await expect(async () => {
    await openDashboardGrid(page, 'keep', dashboard);
    found = await narrowToRow(page, dashboard, [{ property: keyField, value }]);
  }).toPass({ timeout: patience(timeout), intervals: [3_000] });
  await expect(page.locator('.details-panel tr').first()).toBeAttached({ timeout: 10_000 });
  const opened = await rowDetailValue(page, keyField);
  if (opened !== value) {
    await found!.restore();
    throw new Error(`the ${dashboard} grid opened "${opened}" rather than the seeded ${value}`);
  }
  return found!;
}

export type OrderState = { values: Record<string, string>; alerts: RowAlert[] };

/** Re-open the row and read Details + Alerts in the same round, until `ready` holds. */
export async function stateWhen(page: Page, grid: Locator, ready: (s: OrderState) => boolean, what: string, timeout = 60_000): Promise<OrderState> {
  let state: OrderState = { values: {}, alerts: [] };
  await expect(async () => {
    await openFirstRow(page, grid);
    await openDetailsTab(page, 'Details');
    const values = await rowDetailValues(page);
    await openDetailsTab(page, 'Alerts');
    state = { values, alerts: await readRowAlerts(page) };
    if (!ready(state)) throw new Error(`${what} — Active Stage ${state.values['Active Stage'] ?? '(none)'}, alerts ${describeAlerts(state.alerts)}`);
  }).toPass({ timeout: patience(timeout), intervals: [2_000] });
  return state;
}

/** `findSeededOrder` + `stateWhen`; the filter is put back if the wait fails. The caller owns `restore`. */
export async function openOrderWhen(page: Page, target: { dashboard: string; keyField: string; order: string }, ready: (s: OrderState) => boolean, what: string): Promise<OrderState & { grid: Locator; restore: () => Promise<void> }> {
  const found = await findSeededOrder(page, { dashboard: target.dashboard, keyField: target.keyField, value: target.order });
  try {
    return { ...found, ...(await stateWhen(page, found.grid, ready, what)) };
  } catch (error) {
    await restoreQuietly(found.restore, `the grid filter narrowed to ${target.order}`);
    throw error;
  }
}
