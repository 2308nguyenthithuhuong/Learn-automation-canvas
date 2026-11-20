import { expect, test } from '@playwright/test';
import { describeTarget, pairToField } from '@work';

test('describeTarget with the default key field', () => {
  expect(describeTarget({ dashboard: 'Open Orders', order: 'RUN7Q1SOTST' })).toBe('Open Orders / Order Number = RUN7Q1SOTST');
});

test('describeTarget with a key field', () => {
  expect(describeTarget({ dashboard: 'Shipments', keyField: 'Delivery', order: '80001' })).toBe('Shipments / Delivery = 80001');
});

test('pairToField', () => {
  expect(pairToField(['Plant', 'P100'])).toEqual({ label: 'Plant', value: 'P100' });
});
