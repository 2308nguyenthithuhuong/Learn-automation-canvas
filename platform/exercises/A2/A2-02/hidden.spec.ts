import { expect, test } from '@playwright/test';
import { formatDate, pad2, shiftDays } from '@work';

test('pad2 and formatDate on other data', () => {
  expect(pad2(0)).toBe('00');
  expect(pad2(25)).toBe('25');
  expect(formatDate(new Date(Date.UTC(2025, 0, 1)))).toBe('2025-01-01');
  expect(formatDate(new Date(Date.UTC(2027, 8, 9)), '.')).toBe('2027.09.09');
});

test('shiftDays backwards, zero and across the new year', () => {
  const start = new Date(Date.UTC(2026, 11, 30, 10));
  expect(formatDate(shiftDays(start, 5))).toBe('2027-01-04');
  expect(formatDate(shiftDays(start, -30))).toBe('2026-11-30');
  expect(formatDate(shiftDays(start, 0))).toBe('2026-12-30');
});

test('shiftDays returns a new date and leaves the input alone', () => {
  const start = new Date(Date.UTC(2026, 5, 15));
  const before = start.getTime();
  const result = shiftDays(start, 10);
  expect(result).not.toBe(start);
  expect(start.getTime()).toBe(before);
  expect(formatDate(result)).toBe('2026-06-25');
});
