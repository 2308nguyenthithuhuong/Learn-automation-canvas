import { expect, test } from '@playwright/test';
import { exactTitle, isTestOrder } from '@work';

const titles: [string, string, boolean][] = [
  ['Open Orders', '\n  Open Orders\t', true],
  ['Open Orders', 'All Open Orders', false],
  ['Open Orders', 'open orders', false],
  ['Orders (EU)', 'Orders (EU)', true],
  ['Orders (EU)', 'Orders EU', false],
  ['Stock + Transit', 'Stock + Transit', true],
  ['Stock + Transit', 'Stock  Transit', false],
  ['Price $ [USD]', ' Price $ [USD] ', true],
  ['a.b', 'axb', false],
  ['Alerts', 'Alerts (3)', false],
];

for (const [title, text, expected] of titles) {
  test(`exactTitle(${JSON.stringify(title)}) on ${JSON.stringify(text)}`, () => {
    expect(exactTitle(title).test(text)).toBe(expected);
  });
}

const numbers: [string, boolean][] = [
  ['K4M2P30POTST', true],
  ['QA20260STTST', true],
  ['ZZ97PRTST', true],
  [' RUN7Q1SOTST', false],
  ['RUN7Q1SOTST2', false],
  ['run7q1SOTST', false],
  ['RUN7QSOTST', false],
  ['RUN7Q1XXTST', false],
  ['X-RUN7Q1SOTST', false],
];

for (const [n, expected] of numbers) {
  test(`isTestOrder(${JSON.stringify(n)})`, () => {
    expect(isTestOrder(n)).toBe(expected);
  });
}
