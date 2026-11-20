import { expect, test } from '@playwright/test';
import { itemLabel, orderSuffix } from '@work';

test('the three order types', () => {
  expect(orderSuffix('sales')).toBe('SO');
  expect(orderSuffix('purchase')).toBe('PO');
  expect(orderSuffix('process')).toBe('PR');
});

test('an unknown order type is an error', () => {
  expect(() => orderSuffix('return')).toThrow(/return/);
});

test('item labels', () => {
  expect(itemLabel(1)).toBe('1 item');
  expect(itemLabel(3)).toBe('3 items');
});
