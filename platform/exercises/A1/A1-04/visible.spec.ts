import { expect, test } from '@playwright/test';
import { isEligible } from '@work';

test('an order in transit that nobody prioritized is eligible', () => {
  expect(isEligible('In Transit', false)).toBe(true);
});

test('a delivered order is not eligible', () => {
  expect(isEligible('Delivered', false)).toBe(false);
});
