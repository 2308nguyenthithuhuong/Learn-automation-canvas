import { expect } from '@playwright/test';

/** Every alert an order can carry: its level and its exact wording. */
export const ALERT = {
  LATE: { level: 'High', text: 'Order is blocked for delivery' },
  PENDING: { level: 'Medium', text: 'Requested date is in the past' },
  DUESOON: { level: 'Medium', text: 'Quantity differs from the confirmation' },
  OVERDUE: { level: 'Low', text: 'Order has no responsible' },
  NOSUPPLY: { level: 'High', text: 'Order is not linked to a purchase order' },
}; // TODO: as const

// TODO: derive both from ALERT
export type AlertCode = string;
export type AlertLevel = string;

// TODO: an interface RowAlert { code; level; message } — all plain strings, read from the UI
export type RowAlert = { code: string; level: string; message: string };

/** Assert `alerts` holds `code` with the catalogue's level and wording. */
export function expectAlert(alerts: RowAlert[], code: AlertCode, order: string): void {
  const found = alerts.find((alert) => alert.code === code);
  // TODO: a message on every expect (order, code, and "missing" / "level" / "wording")
  // TODO: also check the level and the (trimmed) wording against ALERT
  expect(found).toBeDefined();
}

/** Assert `alerts` does not hold `code`. */
export function expectNoAlert(alerts: RowAlert[], code: AlertCode, order: string): void {
  // TODO: message with the order, the code and "should not"
}
