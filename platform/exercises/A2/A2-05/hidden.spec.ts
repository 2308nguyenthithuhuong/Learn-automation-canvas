import { expect, test } from '@playwright/test';
import { firstExclusion, valuesOf, type FilterRule } from '@work';

const r = (property: string, operator: string, value: string): FilterRule => ({ property, operator, value });

test('firstExclusion takes the first of two', () => {
  const rules = [r('Country', 'Is', 'NL'), r('Stage', 'Is not', 'Delivered'), r('Plant', 'Is not', 'P100'), r('Owner', 'Is', 'qa')];
  expect(firstExclusion(rules)).toBe(rules[1]);
});

test('firstExclusion returns undefined when there is none', () => {
  expect(firstExclusion([r('Stage', 'Is', 'Created'), r('Stage', 'is not', 'Created'), r('Stage', 'Is Not', 'X')])).toBeUndefined();
  expect(firstExclusion([])).toBeUndefined();
});

test('valuesOf on other lists', () => {
  expect(valuesOf([r('A', 'Is', ''), r('B', 'Is', ''), r('C', 'Is', 'x'), r('D', 'Is', '')])).toEqual(['x']);
  expect(valuesOf([r('A', 'Is', '1'), r('B', 'Is', '2')])).toEqual(['1', '2']);
  expect(valuesOf([])).toEqual([]);
});
