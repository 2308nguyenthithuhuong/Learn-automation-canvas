import { expect, test } from '@playwright/test';
import { formatDate, pad2, shiftDays } from '@work';

test('pad2 and formatDate still work', () => {
  expect(pad2(4)).toBe('04');
  expect(formatDate(new Date(Date.UTC(2026, 2, 7)))).toBe('2026-03-07');
  expect(formatDate(new Date(Date.UTC(2026, 10, 30)), '/')).toBe('2026/11/30');
});

test('shiftDays moves into the next month', () => {
  expect(formatDate(shiftDays(new Date(Date.UTC(2026, 2, 30)), 3))).toBe('2026-04-02');
});
