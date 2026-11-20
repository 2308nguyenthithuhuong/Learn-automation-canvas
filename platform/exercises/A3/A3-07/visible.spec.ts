import { expect, test } from '@playwright/test';
import { changedFields, toPairs, toRecord } from '@work';

test('toRecord', () => {
  const record = toRecord([['Order Number', 'RUN7Q1SOTST'], ['Stage', 'In Transit'], ['Plant', 'P100']]);
  expect(record['Stage']).toBe('In Transit');
  expect(record).toEqual({ 'Order Number': 'RUN7Q1SOTST', Stage: 'In Transit', Plant: 'P100' });
});

test('toPairs', () => {
  expect(toPairs({ Stage: 'Created', Plant: 'P100' })).toEqual([['Stage', 'Created'], ['Plant', 'P100']]);
});

test('changedFields finds the changed stage', () => {
  const before = { Stage: 'Created', Plant: 'P100' };
  const after = { Stage: 'In Transit', Plant: 'P100' };
  expect(changedFields(before, after)).toEqual(['Stage']);
});
