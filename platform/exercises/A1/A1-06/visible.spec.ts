import { expect, test } from '@playwright/test';
import { orderNumber } from '@work';

test('a sales order', () => {
  expect(orderNumber('RUN7Q', 1, 'sales')).toBe('RUN7Q1SOTST');
});

test('a stock transfer', () => {
  expect(orderNumber('RUN7Q', 4, 'transfer')).toBe('RUN7Q4STTST');
});

test('an unknown type is an error', () => {
  expect(() => orderNumber('RUN7Q', 1, 'return')).toThrow(/return/);
});

test('an index of 0 is an error', () => {
  expect(() => orderNumber('RUN7Q', 0, 'sales')).toThrow();
});
