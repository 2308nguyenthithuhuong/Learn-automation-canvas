import { expect, test } from '@playwright/test';
import { removeRules, type FilterRule } from '@work';

const r = (property: string, value = 'x'): FilterRule => ({ property, operator: 'Is', value });
const props = (rules: FilterRule[]) => rules.map((x) => x.property);

test('three in a row at the start and two at the end', () => {
  const rules = [r('Owner'), r('Owner'), r('Plant'), r('Stage'), r('Material'), r('Plant'), r('Owner')];
  expect(removeRules(rules, ['Owner', 'Plant'])).toBe(5);
  expect(props(rules)).toEqual(['Stage', 'Material']);
});

test('keeps the order of the remaining rules', () => {
  const rules = [r('A', '1'), r('X'), r('B', '2'), r('X'), r('X'), r('C', '3')];
  removeRules(rules, ['X']);
  expect(rules.map((x) => x.value)).toEqual(['1', '2', '3']);
});

test('nothing to remove, everything, or no properties', () => {
  const none = [r('A'), r('B')];
  expect(removeRules(none, ['Z'])).toBe(0);
  expect(props(none)).toEqual(['A', 'B']);

  const all = [r('A'), r('A'), r('A')];
  expect(removeRules(all, ['A'])).toBe(3);
  expect(all).toEqual([]);

  const keep = [r('A'), r('B')];
  expect(removeRules(keep, [])).toBe(0);
  expect(props(keep)).toEqual(['A', 'B']);
});
