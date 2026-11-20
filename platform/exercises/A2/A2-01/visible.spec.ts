import { expect, test } from '@playwright/test';
import { formatDate, pad2 } from '@work';

test('pad2 adds a leading zero', () => {
  expect(pad2(7)).toBe('07');
  expect(pad2(12)).toBe('12');
});

test('formatDate uses - by default', () => {
  expect(formatDate(new Date(Date.UTC(2026, 2, 7)))).toBe('2026-03-07');
});

test('formatDate with a custom separator', () => {
  expect(formatDate(new Date(Date.UTC(2026, 10, 30)), '/')).toBe('2026/11/30');
});
