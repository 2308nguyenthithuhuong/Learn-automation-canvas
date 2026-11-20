import { expect, test } from '@playwright/test';
import { orderNumber } from '@work';

const valid: [string, number, string, string][] = [
  ['AB12C', 1, 'sales', 'AB12C1SOTST'],
  ['AB12C', 2, 'purchase', 'AB12C2POTST'],
  ['AB12C', 3, 'process', 'AB12C3PRTST'],
  ['AB12C', 9, 'transfer', 'AB12C9STTST'],
  ['Z9', 10, 'sales', 'Z910SOTST'],
  ['K4M2P', 25, 'purchase', 'K4M2P25POTST'],
  ['QA2026', 100, 'transfer', 'QA2026100STTST'],
];

for (const [run, index, type, expected] of valid) {
  test(`orderNumber('${run}', ${index}, '${type}')`, () => {
    expect(orderNumber(run, index, type)).toBe(expected);
  });
}

const invalid: [string, number, string][] = [
  ['AB12C', 1, 'Sales'],
  ['AB12C', 1, 'stock'],
  ['', 1, 'sales'],
  ['AB12C', 0, 'purchase'],
  ['AB12C', -3, 'process'],
];

for (const [run, index, type] of invalid) {
  test(`orderNumber('${run}', ${index}, '${type}') throws`, () => {
    expect(() => orderNumber(run, index, type)).toThrow();
  });
}

test('the error for an unknown type names the type', () => {
  expect(() => orderNumber('AB12C', 1, 'stock')).toThrow(/stock/);
});
