import { expect, test } from '@playwright/test';
import { describeRule, visibleColumns } from '@work';

test('describe a rule, with and without negate', () => {
  expect(describeRule({ column: 'Status', operator: 'equals', value: 'Open' })).toBe('Status equals "Open"');
  expect(describeRule({ column: 'Status', operator: 'equals', value: 'Open', negate: true })).toBe('Status not equals "Open"');
});

test('columns without `visible` are visible', () => {
  expect(visibleColumns([{ name: 'Order' }, { name: 'Material', visible: false }, { name: 'Status', visible: true }])).toEqual(['Order', 'Status']);
});
