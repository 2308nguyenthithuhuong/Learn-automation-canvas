import { expect, test } from '@playwright/test';
import { describeFilter, describeFilterRule } from '@work';

test('a text value', () => {
  expect(describeFilterRule({ property: 'Material Number', operator: 'Contains', value: '1020' })).toBe('Material Number Contains 1020');
});

test('several values', () => {
  expect(describeFilterRule({ property: 'Stage', operator: 'Is any of', value: ['In Transit', 'On Stock'] })).toBe('Stage Is any of In Transit, On Stock');
});

test('no value', () => {
  expect(describeFilterRule({ property: 'Comment', operator: 'Is empty' })).toBe('Comment Is empty');
});

test('a whole filter', () => {
  expect(
    describeFilter([
      { property: 'Material Number', operator: 'Contains', value: '1020' },
      { property: 'Stage', operator: 'Is any of', value: ['In Transit', 'On Stock'] },
    ]),
  ).toBe('Material Number Contains 1020 AND Stage Is any of In Transit, On Stock');
  expect(describeFilter([])).toBe('No filter');
});
