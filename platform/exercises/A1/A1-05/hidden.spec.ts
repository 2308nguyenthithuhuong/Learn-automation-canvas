import { expect, test } from '@playwright/test';
import { itemLabel, orderSuffix } from '@work';

test('valid types, in another order', () => {
  expect(orderSuffix('process')).toBe('PR');
  expect(orderSuffix('sales')).toBe('SO');
  expect(orderSuffix('purchase')).toBe('PO');
});

for (const bad of ['Sales', 'transfer', 'purchases']) {
  test(`orderSuffix('${bad}') throws and names the value`, () => {
    expect(() => orderSuffix(bad)).toThrow(bad);
  });
}

test("orderSuffix('') throws", () => {
  expect(() => orderSuffix('')).toThrow();
});

test('item labels for other counts', () => {
  expect(itemLabel(0)).toBe('0 items');
  expect(itemLabel(2)).toBe('2 items');
  expect(itemLabel(11)).toBe('11 items');
  expect(itemLabel(1)).toBe('1 item');
});
