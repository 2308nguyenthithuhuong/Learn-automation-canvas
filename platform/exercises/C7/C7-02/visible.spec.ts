// The platform's fixed suite: tests tagged with the test case they automate. Some fail on purpose.
import { expect, test } from '@playwright/test';

test('9001: order is found on Sales Orders', { tag: ['@case:9001', '@steps:1'] }, () => {
  expect('SO-10001').toMatch(/^SO-/);
});

test('9001: stage is Pending Confirmation (fails on purpose)', { tag: ['@case:9001', '@steps:2'] }, () => {
  expect('Order Confirmed', 'Active Stage').toBe('Pending Confirmation');
});

test('9001: comment is saved', { tag: ['@case:9001', '@steps:3'] }, () => {
  expect(['Escalated']).toContain('Escalated');
});

test('9002: prioritize with a valid reason', { tag: ['@case:9002', '@steps:1,2'] }, () => {
  expect('Customer Escalation').not.toBe('Tender');
});

test('9002: the toast names the order', { tag: ['@case:9002', '@steps:3'] }, () => {
  expect('Mark as prioritized has been applied to SO-10002').toContain('SO-10002');
});

test('9003: only on another environment (skipped)', { tag: ['@case:9003', '@steps:1'] }, () => {
  test.skip(true, 'not automated on practice-test');
});

test('9003: read-only role sees no actions', { tag: ['@case:9003', '@steps:2'] }, () => {
  expect([]).toEqual([]);
});

test('9004: a wait that outlives its test budget (times out on purpose)', { tag: ['@case:9004', '@steps:1'] }, async () => {
  test.setTimeout(500);
  await new Promise((resolve) => setTimeout(resolve, 3_000));
});

test('a helper self-check without a test case', () => {
  expect(1 + 1).toBe(2);
});
