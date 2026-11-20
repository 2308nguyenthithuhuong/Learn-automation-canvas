import { expect, test } from '@playwright/test';
import { addRule, firstAndLast, type FilterRule } from '@work';

const r = (property: string, value: string): FilterRule => ({ property, operator: 'Is', value });

test('addRule edits the given list and counts up', () => {
  const list: FilterRule[] = [];
  expect(addRule(list, r('Country', 'NL'))).toBe(1);
  expect(addRule(list, r('Country', 'BE'))).toBe(2);
  expect(list.map((x) => x.value)).toEqual(['NL', 'BE']);
});

test('firstAndLast with one, two and five rules', () => {
  const one = [r('A', '1')];
  expect(firstAndLast(one)).toEqual([one[0], one[0]]);
  const two = [r('A', '1'), r('B', '2')];
  expect(firstAndLast(two)).toEqual([two[0], two[1]]);
  const five = ['1', '2', '3', '4', '5'].map((v) => r('Line', v));
  const [first, last] = firstAndLast(five);
  expect(first.value).toBe('1');
  expect(last.value).toBe('5');
});
