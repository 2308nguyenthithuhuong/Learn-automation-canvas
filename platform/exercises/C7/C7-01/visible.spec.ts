// The platform's fixed suite for this exercise: 3 pass, 2 fail on purpose, 1 is skipped.
import { expect, test } from '@playwright/test';

test('order number follows the convention', () => {
  expect('K3M9Q2AB1SOTST').toMatch(/^[0-9A-Z]{8}\d+SOTST$/);
});

test('quantity is positive', () => {
  expect(150).toBeGreaterThan(0);
});

test('stage label is known', () => {
  expect(['Pending Confirmation', 'Order Confirmed']).toContain('Order Confirmed');
});

test('confirmed quantity matches (fails on purpose)', () => {
  expect(0, 'the order was seeded unconfirmed').toBe(150);
});

test('alert wording (fails on purpose)', () => {
  expect('Pending confirmation', 'PEND-CONF wording').toBe('Pending Confirmation');
});

test('linking on another environment (skipped)', () => {
  test.skip(true, 'not automated on practice-test');
});
