import { expect, test } from '@playwright/test';
import { atLeast, has, makeOrderNumbers, type Alert } from '@work';

const alerts: Alert[] = [
  { code: 'PEND-CONF', severity: 'Medium', message: 'Order not confirmed yet' },
  { code: 'LATE', severity: 'High', message: 'Delivery is late' },
  { code: 'DUE-SOON', severity: 'Low', message: 'Due within 7 days' },
];

test('has returns a predicate', () => {
  const lateAndPending = has('PEND-CONF', 'LATE');
  expect(lateAndPending(alerts)).toBe(true);
  expect(has('PEND-OVERDUE')(alerts)).toBe(false);
});

test('atLeast works with filter', () => {
  expect(alerts.filter(atLeast('Medium')).map((a) => a.code)).toEqual(['PEND-CONF', 'LATE']);
});

test('makeOrderNumbers counts per run', () => {
  const next = makeOrderNumbers('RUN7Q');
  expect(next()).toBe('RUN7Q1SOTST');
  expect(next()).toBe('RUN7Q2SOTST');
});
