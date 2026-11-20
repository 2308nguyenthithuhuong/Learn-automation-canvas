import { expect, test } from '@playwright/test';
import { hasAll, hasAny, noHigh, type Alert } from '@work';

const alerts: Alert[] = [
  { code: 'LATE', severity: 'High', message: 'Late by 2 days' },
  { code: 'PEND-OVERDUE', severity: 'High', message: 'Confirmation overdue' },
  { code: 'NO-ETA', severity: 'Medium', message: 'No arrival date' },
];

test('hasAll on other data', () => {
  expect(hasAll(alerts, ['NO-ETA', 'LATE', 'PEND-OVERDUE'])).toBe(true);
  expect(hasAll(alerts, ['NO-ETA', 'DUE-SOON'])).toBe(false);
  expect(hasAll(alerts, ['DUE-SOON', 'NO-ETA'])).toBe(false);
  expect(hasAll(alerts, ['PEND'])).toBe(false);
  expect(hasAll(alerts, [])).toBe(true);
  expect(hasAll([], ['LATE'])).toBe(false);
});

test('hasAny on other data', () => {
  expect(hasAny(alerts, ['DUE-SOON', 'QTY-SHORT', 'NO-ETA'])).toBe(true);
  expect(hasAny(alerts, ['PEND', 'late'])).toBe(false);
  expect(hasAny(alerts, [])).toBe(false);
  expect(hasAny([], ['LATE'])).toBe(false);
});

test('noHigh on other data', () => {
  expect(noHigh(alerts)).toBe(false);
  expect(noHigh([alerts[2]])).toBe(true);
  expect(noHigh([])).toBe(true);
});
