import { expect, test } from '@playwright/test';
import { fieldOf, setValue, type FilterRule } from '@work';

test('fieldOf on another rule, every key', () => {
  const other: FilterRule = { property: 'Stage', operator: 'Is not', value: 'Delivered' };
  expect(fieldOf(other, 'property')).toBe('Stage');
  expect(fieldOf(other, 'operator')).toBe('Is not');
  expect(fieldOf(other, 'value')).toBe('Delivered');
});

test('setValue edits the same object only on value', () => {
  const target: FilterRule = { property: 'Plant', operator: 'Is', value: 'P100' };
  const returned = setValue(target, 'P200');
  expect(returned).toBe(target);
  expect(target).toEqual({ property: 'Plant', operator: 'Is', value: 'P200' });
});
