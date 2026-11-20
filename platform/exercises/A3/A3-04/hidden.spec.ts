import { expect, test } from '@playwright/test';
import { describeTarget, pairToField } from '@work';

test('describeTarget on other targets', () => {
  expect(describeTarget({ dashboard: 'Purchase Orders', order: 'K4M3POTST' })).toBe('Purchase Orders / Order Number = K4M3POTST');
  expect(describeTarget({ order: '4500012', dashboard: 'Inbound', keyField: 'PO Item' })).toBe('Inbound / PO Item = 4500012');
  expect(describeTarget({ dashboard: 'Alerts', keyField: undefined, order: 'Z9' })).toBe('Alerts / Order Number = Z9');
});

test('pairToField on other pairs', () => {
  expect(pairToField(['Requested Quantity', '250'])).toEqual({ label: 'Requested Quantity', value: '250' });
  expect(pairToField(['Comment', ''])).toEqual({ label: 'Comment', value: '' });
});
