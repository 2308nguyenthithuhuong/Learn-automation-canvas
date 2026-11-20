import { expect, test } from '@playwright/test';
import { hasAll, hasAny, noHigh, type Alert } from '@work';

const alerts: Alert[] = [
  { code: 'PEND-CONF', severity: 'Medium', message: 'Order not confirmed yet' },
  { code: 'DUE-SOON', severity: 'Low', message: 'Delivery due within 7 days' },
];

test('hasAll', () => {
  expect(hasAll(alerts, ['PEND-CONF', 'DUE-SOON'])).toBe(true);
  expect(hasAll(alerts, ['PEND-CONF', 'LATE'])).toBe(false);
});

test('hasAny', () => {
  expect(hasAny(alerts, ['LATE', 'DUE-SOON'])).toBe(true);
  expect(hasAny(alerts, ['LATE'])).toBe(false);
});

test('noHigh', () => {
  expect(noHigh(alerts)).toBe(true);
  expect(noHigh([...alerts, { code: 'LATE', severity: 'High', message: 'Delivery is late' }])).toBe(false);
});
