import { expect, test } from '@playwright/test';
import { codesWithLevel, describeAlert, WATCHED_ALERTS } from '@work';

test('describe an alert', () => {
  expect(describeAlert('PENDING')).toBe('PENDING (Medium): Requested date is in the past');
});

test('the watched alerts are real alerts', () => {
  expect(WATCHED_ALERTS.map(describeAlert)).toEqual([
    'LATE (High): Order is blocked for delivery',
    'DUESOON (Medium): Quantity differs from the confirmation',
  ]);
});

test('alerts by level', () => {
  expect(codesWithLevel('High')).toEqual(['LATE', 'NOSUPPLY']);
});
