import { expect, test } from '@playwright/test';
import { firstExclusion, valuesOf, type FilterRule } from '@work';

const rules: FilterRule[] = [
  { property: 'Stage', operator: 'Is', value: 'In Transit' },
  { property: 'Plant', operator: 'Is not', value: 'P900' },
  { property: 'Comment', operator: 'Is empty', value: '' },
  { property: 'Order Number', operator: 'Contains', value: '4500' },
];

test('firstExclusion finds the Is not rule', () => {
  expect(firstExclusion(rules)?.property).toBe('Plant');
});

test('valuesOf skips empty values', () => {
  expect(valuesOf(rules)).toEqual(['In Transit', 'P900', '4500']);
});
