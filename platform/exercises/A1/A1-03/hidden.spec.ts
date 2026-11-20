import { expect, test } from '@playwright/test';
import { salesOrderNumber } from '@work';

const cases: [string, number, string][] = [
  ['AB12C', 1, 'AB12C1SOTST'],
  ['ZZ9', 7, 'ZZ97SOTST'],
  ['K4M2P', 30, 'K4M2P30SOTST'],
  ['X', 105, 'X105SOTST'],
  ['QA2026', 0, 'QA20260SOTST'],
];

for (const [run, index, expected] of cases) {
  test(`salesOrderNumber('${run}', ${index})`, () => {
    expect(salesOrderNumber(run, index)).toBe(expected);
  });
}
