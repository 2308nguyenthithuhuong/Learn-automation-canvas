import { expect, test } from '@playwright/test';
import { removeRules, type FilterRule } from '@work';

const r = (property: string, value: string): FilterRule => ({ property, operator: 'Is', value });

test('removes the Plant and Owner rules', () => {
  const rules = [r('Stage', 'Created'), r('Plant', 'P100'), r('Country', 'NL'), r('Owner', 'qa')];
  expect(removeRules(rules, ['Plant', 'Owner'])).toBe(2);
  expect(rules.map((x) => x.property)).toEqual(['Stage', 'Country']);
});

test('removes two rules standing next to each other', () => {
  const rules = [r('Stage', 'Created'), r('Plant', 'P100'), r('Plant', 'P200'), r('Country', 'NL')];
  expect(removeRules(rules, ['Plant'])).toBe(2);
  expect(rules.map((x) => x.property)).toEqual(['Stage', 'Country']);
});
