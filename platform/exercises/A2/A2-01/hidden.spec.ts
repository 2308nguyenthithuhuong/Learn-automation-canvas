import { expect, test } from '@playwright/test';
import { formatDate, pad2 } from '@work';

test('pad2 on edge values', () => {
  expect(pad2(0)).toBe('00');
  expect(pad2(9)).toBe('09');
  expect(pad2(10)).toBe('10');
  expect(pad2(31)).toBe('31');
});

const cases: [number, number, number, string | undefined, string][] = [
  [2025, 0, 1, undefined, '2025-01-01'],
  [2027, 11, 31, undefined, '2027-12-31'],
  [2026, 8, 9, '.', '2026.09.09'],
  [2024, 1, 29, '', '20240229'],
  [2030, 9, 5, ' / ', '2030 / 10 / 05'],
];

for (const [y, m, d, sep, expected] of cases) {
  test(`formatDate(${y}-${m + 1}-${d}, ${JSON.stringify(sep)})`, () => {
    const date = new Date(Date.UTC(y, m, d, 23, 30));
    expect(sep === undefined ? formatDate(date) : formatDate(date, sep)).toBe(expected);
  });
}
