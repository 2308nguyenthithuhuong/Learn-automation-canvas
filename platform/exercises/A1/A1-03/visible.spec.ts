import { expect, test } from '@playwright/test';
import { salesOrderNumber } from '@work';

test('first order of run RUN7Q', () => {
  expect(salesOrderNumber('RUN7Q', 1)).toBe('RUN7Q1SOTST');
});

test('twelfth order of run RUN7Q', () => {
  expect(salesOrderNumber('RUN7Q', 12)).toBe('RUN7Q12SOTST');
});
