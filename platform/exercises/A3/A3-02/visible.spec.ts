import { expect, test } from '@playwright/test';
import { bySeverity, findAlert, onlyCodes, type Alert } from '@work';

const alerts: Alert[] = [
  { code: 'PEND-CONF', severity: 'Medium', message: 'Order not confirmed yet' },
  { code: 'LATE', severity: 'High', message: 'Delivery is late' },
  { code: 'DUE-SOON', severity: 'Low', message: 'Delivery due within 7 days' },
];

test('bySeverity keeps only High', () => {
  expect(bySeverity(alerts, 'High').map((a) => a.code)).toEqual(['LATE']);
});

test('findAlert by code', () => {
  expect(findAlert(alerts, 'DUE-SOON')?.message).toBe('Delivery due within 7 days');
  expect(findAlert(alerts, 'NO-ETA')).toBeUndefined();
});

test('onlyCodes', () => {
  expect(onlyCodes(alerts, ['DUE-SOON', 'PEND-CONF']).map((a) => a.code)).toEqual(['PEND-CONF', 'DUE-SOON']);
});
