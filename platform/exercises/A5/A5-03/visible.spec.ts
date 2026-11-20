import { expect, test } from '@playwright/test';
import { matches, nextRules, type FilterRule } from '@work';

const open: FilterRule = { column: 'Status', operator: 'equals', value: 'Open' };
const mat: FilterRule = { column: 'Material', operator: 'contains', value: 'MAT' };

test('keep, clear, or a new list', () => {
  expect(nextRules([open], 'keep')).toEqual([open]);
  expect(nextRules([open], 'clear')).toEqual([]);
  expect(nextRules([open], [mat])).toEqual([mat]);
});

test('the three operators', () => {
  expect(matches(open, 'Open')).toBe(true);
  expect(matches(mat, 'XMAT-1')).toBe(true);
  expect(matches({ column: 'Order', operator: 'starts with', value: 'SO-' }, 'PO-1')).toBe(false);
});
