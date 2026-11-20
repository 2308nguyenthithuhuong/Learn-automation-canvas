import { expect, test } from '@playwright/test';
import { normalizeLabel, normalizeLabels, orderNumbers } from '@work';

test('tabs, several lines, only spaces, already clean', () => {
  expect(normalizeLabel('\tRequested\t\tQuantity')).toBe('Requested Quantity');
  expect(normalizeLabel('Ship-to\n\n  Country\n')).toBe('Ship-to Country');
  expect(normalizeLabel('   ')).toBe('');
  expect(normalizeLabel('Owner')).toBe('Owner');
});

test('normalizeLabels keeps the input and handles empty lists', () => {
  const input = ['  A  B ', 'C'];
  expect(normalizeLabels(input)).toEqual(['A B', 'C']);
  expect(input).toEqual(['  A  B ', 'C']);
  expect(normalizeLabels([])).toEqual([]);
});

test('orderNumbers on other rows', () => {
  expect(orderNumbers([{ orderNumber: 'K4M1POTST', stage: 'On Stock' }])).toEqual(['K4M1POTST']);
  expect(orderNumbers([])).toEqual([]);
});
