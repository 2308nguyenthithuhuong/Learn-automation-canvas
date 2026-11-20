import { expect } from '@playwright/test';

/** Every alert an order can carry: its level and its exact wording. */
export const ALERT = {
  LATE: { level: 'High', text: 'Order is blocked for delivery' },
  PENDING: { level: 'Medium', text: 'Requested date is in the past' },
  DUESOON: { level: 'Medium', text: 'Quantity differs from the confirmation' },
  OVERDUE: { level: 'Low', text: 'Order has no responsible' },
  NOSUPPLY: { level: 'High', text: 'Order is not linked to a purchase order' },
} as const;

export type AlertCode = keyof typeof ALERT;
export type AlertLevel = (typeof ALERT)[AlertCode]['level'];

/** An alert as read from the UI: plain strings, the UI may show anything. */
export interface RowAlert {
  code: string;
  level: string;
  message: string;
}

/** Assert `alerts` holds `code` with the catalogue's level and wording. */
export function expectAlert(alerts: RowAlert[], code: AlertCode, order: string): void {
  const found = alerts.find((alert) => alert.code === code);
  const present = alerts.map((alert) => alert.code).join(', ') || 'none';
  expect(found, `${order}: alert ${code} is missing (present: ${present})`).toBeDefined();
  if (!found) return;
  expect(found.level, `${order}: alert ${code} has the wrong level`).toBe(ALERT[code].level);
  expect(found.message.trim(), `${order}: alert ${code} has the wrong wording`).toBe(ALERT[code].text);
}

/** Assert `alerts` does not hold `code`. */
export function expectNoAlert(alerts: RowAlert[], code: AlertCode, order: string): void {
  const codes = alerts.map((alert) => alert.code);
  expect(codes, `${order}: alert ${code} should not be there`).not.toContain(code);
}
