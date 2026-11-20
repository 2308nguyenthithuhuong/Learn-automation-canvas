import { expect, test } from '@playwright/test';
import { addRule, firstAndLast, rules } from '@work';

test('rules holds three rules', () => {
  expect(rules.length).toBe(3);
  expect(rules[1]).toEqual({ property: 'Plant', operator: 'Is', value: 'P100' });
  expect(rules[2].property).toBe('Order Number');
});

test('addRule pushes and returns the new count', () => {
  const list = [...rules];
  expect(addRule(list, { property: 'Material', operator: 'Is', value: 'M-1020' })).toBe(4);
  expect(list[3].value).toBe('M-1020');
});

test('firstAndLast', () => {
  const [first, last] = firstAndLast(rules);
  expect(first.property).toBe('Stage');
  expect(last.property).toBe('Order Number');
});
