import { expect, test } from '@playwright/test';
import { isEligible } from '@work';

const cases: [string, boolean, boolean][] = [
  ['Created', false, true],
  ['Created', true, false],
  ['On Stock', false, true],
  ['On Stock', true, false],
  ['Delivered', true, false],
  ['Delivered', false, false],
  ['delivered', false, true],
  ['', true, false],
];

for (const [stage, isPrioritized, expected] of cases) {
  test(`isEligible('${stage}', ${isPrioritized}) is ${expected}`, () => {
    expect(isEligible(stage, isPrioritized)).toBe(expected);
  });
}
