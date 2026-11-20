import { expect, test } from '@playwright/test';
import { describeFilter, describeFilterRule, type FilterRule } from '@work';

const cases: [FilterRule, string][] = [
  [{ property: 'Order Number', operator: 'Starts with', value: '4500' }, 'Order Number Starts with 4500'],
  [{ property: 'Quantity', operator: 'Is', value: 0 }, 'Quantity Is 0'],
  [{ property: 'Quantity', operator: 'Greater than', value: 250 }, 'Quantity Greater than 250'],
  [{ property: 'Plant', operator: 'Is any of', value: ['P100'] }, 'Plant Is any of P100'],
  [{ property: 'Plant', operator: 'Is any of', value: [] }, 'Plant Is any of'],
  [{ property: 'Alert', operator: 'Is any of', value: ['PEND-CONF', 'PEND-OVERDUE', 'LATE'] }, 'Alert Is any of PEND-CONF, PEND-OVERDUE, LATE'],
  [{ property: 'Comment', operator: 'Is not empty' }, 'Comment Is not empty'],
  [{ property: 'Owner', operator: 'Is', value: '' }, 'Owner Is'],
  [{ property: 'Stage', operator: 'Is not', value: 'Delivered' }, 'Stage Is not Delivered'],
  [{ property: 'Country', operator: 'Is none of', value: ['NL', 'BE'] }, 'Country Is none of NL, BE'],
];

for (const [rule, expected] of cases) {
  test(`describeFilterRule → ${expected}`, () => {
    expect(describeFilterRule(rule)).toBe(expected);
  });
}

test('describeFilter with one and three rules', () => {
  expect(describeFilter([cases[0][0]])).toBe('Order Number Starts with 4500');
  expect(describeFilter([cases[1][0], cases[6][0], cases[5][0]])).toBe(
    'Quantity Is 0 AND Comment Is not empty AND Alert Is any of PEND-CONF, PEND-OVERDUE, LATE',
  );
  expect(describeFilter([])).toBe('No filter');
});
