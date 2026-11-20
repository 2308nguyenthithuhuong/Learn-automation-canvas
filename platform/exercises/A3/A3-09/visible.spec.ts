import { expect, test } from '@playwright/test';
import { exactTitle, isTestOrder } from '@work';

test('exactTitle matches the title with spaces around it', () => {
  expect(exactTitle('Open Orders').test('  Open Orders ')).toBe(true);
});

test('exactTitle does not match a longer title', () => {
  expect(exactTitle('Open Orders').test('Open Orders Archive')).toBe(false);
});

test('isTestOrder', () => {
  expect(isTestOrder('RUN7Q1SOTST')).toBe(true);
  expect(isTestOrder('4500012')).toBe(false);
});
