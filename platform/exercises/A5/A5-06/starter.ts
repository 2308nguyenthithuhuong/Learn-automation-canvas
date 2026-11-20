/** Every alert an order can carry: its level and its exact wording. */
export const ALERT = {
  LATE: { level: 'High', text: 'Order is blocked for delivery' },
  PENDING: { level: 'Medium', text: 'Requested date is in the past' },
  DUESOON: { level: 'Medium', text: 'Quantity differs from the confirmation' },
  OVERDUE: { level: 'Low', text: 'Order has no responsible' },
  NOSUPPLY: { level: 'High', text: 'Order is not linked to a purchase order' },
}; // TODO: as const

// TODO: derive both types from ALERT
export type AlertCode = string;
export type AlertLevel = string;

/** 'PENDING (Medium): Requested date is in the past' */
export function describeAlert(code: AlertCode): string {
  const alert = ALERT[code];
  return `${code} (${alert.level}): ${alert.text}`;
}

/** The codes of every alert with that level, in catalogue order. */
export function codesWithLevel(level: AlertLevel): AlertCode[] {
  const codes = Object.keys(ALERT) as AlertCode[];
  return codes.filter((code) => ALERT[code].level === level);
}

/** The alerts this team watches: blocked delivery, and quantity mismatch. */
export const WATCHED_ALERTS: AlertCode[] = ['LATE', 'PENDNG'];
