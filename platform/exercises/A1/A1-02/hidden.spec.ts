import { expect, test } from '@playwright/test';
import { kindOf } from '@work';

test('kindOf on other values', () => {
  expect(kindOf('')).toBe('string');
  expect(kindOf(0)).toBe('number');
  expect(kindOf(false)).toBe('boolean');
  expect(kindOf(undefined)).toBe('undefined');
  expect(kindOf(null)).toBe('null');
  expect(kindOf([])).toBe('array');
  expect(kindOf({})).toBe('object');
  expect(kindOf({ length: 2 })).toBe('object');
});
