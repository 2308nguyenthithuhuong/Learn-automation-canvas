import { expect, test } from '@playwright/test';
import { fieldOf, rule, setValue } from '@work';

test('the rule object', () => {
  expect(rule).toEqual({ property: 'Order Number', operator: 'Contains', value: '4500' });
});

test('fieldOf reads a property by name', () => {
  expect(fieldOf(rule, 'property')).toBe('Order Number');
  expect(fieldOf(rule, 'operator')).toBe('Contains');
});

test('setValue changes the value', () => {
  const copy = { ...rule };
  expect(setValue(copy, '4501').value).toBe('4501');
});
