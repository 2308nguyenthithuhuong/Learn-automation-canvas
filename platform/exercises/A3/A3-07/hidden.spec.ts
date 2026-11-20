import { expect, test } from '@playwright/test';
import { changedFields, toPairs, toRecord } from '@work';

test('toRecord: later pair wins, empty list', () => {
  expect(toRecord([['Owner', 'a'], ['Country', 'NL'], ['Owner', 'b']])).toEqual({ Owner: 'b', Country: 'NL' });
  expect(toRecord([])).toEqual({});
});

test('toPairs: empty object, order kept', () => {
  expect(toPairs({})).toEqual([]);
  expect(toPairs({ Z: '1', A: '2', M: '3' })).toEqual([['Z', '1'], ['A', '2'], ['M', '3']]);
});

test('changedFields: nothing, new labels, emptied values', () => {
  const base = { Stage: 'On Stock', Owner: 'qa', Comment: 'urgent' };
  expect(changedFields(base, { ...base })).toEqual([]);
  expect(changedFields(base, { Comment: '', Stage: 'On Stock', 'Delivery Date': '2026-03-07' })).toEqual(['Comment', 'Delivery Date']);
  expect(changedFields({}, { A: '1' })).toEqual(['A']);
  expect(changedFields(base, {})).toEqual([]);
});
