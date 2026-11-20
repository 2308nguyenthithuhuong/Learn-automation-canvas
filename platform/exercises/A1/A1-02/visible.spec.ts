import { expect, test } from '@playwright/test';
import { comment, deliveredAt, guesses, isPrioritized, kindOf, order, orderId, quantity } from '@work';

test('the guesses match typeof', () => {
  expect(guesses.orderId).toBe(typeof orderId);
  expect(guesses.quantity).toBe(typeof quantity);
  expect(guesses.isPrioritized).toBe(typeof isPrioritized);
  expect(guesses.comment).toBe(typeof comment);
  expect(guesses.deliveredAt).toBe(typeof deliveredAt);
  expect(guesses.order).toBe(typeof order);
});

test('kindOf names null and arrays', () => {
  expect(kindOf('SO-10001')).toBe('string');
  expect(kindOf(12)).toBe('number');
  expect(kindOf(null)).toBe('null');
  expect(kindOf(['SO-10001', 'SO-10002'])).toBe('array');
});
