import { expect, test } from '@playwright/test';
import { describeAlerts, has, toRecord, type Alert, type Pair } from '@work';

const dump: Pair[] = [
  ['  Order Number: ', 'RUN7Q1SOTST'],
  ['Stage', '  In Transit '],
  ['Planned\n  Delivery   Date', '2026-03-07'],
  ['', '(empty row)'],
];

const alerts: Alert[] = [
  { code: 'DUE-SOON', severity: 'Low', message: 'Due within 7 days' },
  { code: 'PEND-CONF', severity: 'Medium', message: 'Order not confirmed yet' },
  { code: 'LATE', severity: 'High', message: 'Delivery is late' },
];

test('toRecord cleans the details panel dump', () => {
  expect(toRecord(dump)).toEqual({ 'Order Number': 'RUN7Q1SOTST', Stage: 'In Transit', 'Planned Delivery Date': '2026-03-07' });
});

test('has builds a predicate', () => {
  expect(has('LATE', 'PEND-CONF')(alerts)).toBe(true);
  expect(has('LATE', 'PEND-OVERDUE')(alerts)).toBe(false);
});

test('describeAlerts', () => {
  expect(describeAlerts(alerts)).toBe('LATE (High), PEND-CONF (Medium), DUE-SOON (Low)');
  expect(describeAlerts([])).toBe('No alerts');
});
