// The platform's fixed suite for the triage exercise: 2 tests pass, 7 fail on purpose, each for a
// different reason. Do not read anything into the app's health: every failure here is staged.
import { expect, test } from '@playwright/test';

test('9701: opens the dashboard of a stopped environment', { tag: ['@case:9701'] }, async ({ page }) => {
  await page.goto('http://127.0.0.1:65123/ops/dashboard');
});

test('9702: reads the profile after the token expired', { tag: ['@case:9702'] }, () => {
  throw new Error('no authenticated API call succeeded — the session is not valid (GET /api/profile 401 missing or expired bearer token)');
});

test('9703: seeds an order while the broker is down', { tag: ['@case:9703'] }, () => {
  throw new Error('Publish run pub-3 reported success but produced nothing for sales-orders:\nproducer: error: broker not reachable — 0 message(s) written to sales-orders');
});

test('9704: waits for a grid that never paints', { tag: ['@case:9704'] }, async ({ page }) => {
  await page.setContent('<div class="data-table__skeleton">loading…</div>');
  await expect(page.locator('.data-table__skeleton'), 'the grid never finished loading').toHaveCount(0, { timeout: 1_000 });
});

test('9705: a wait that outlives the test budget', { tag: ['@case:9705'] }, async () => {
  test.setTimeout(1_000);
  await new Promise((resolve) => setTimeout(resolve, 3_000));
});

test('9706: the overdue alert has the wrong severity', { tag: ['@case:9706'] }, () => {
  expect('Info', 'K3M9Q2AB1SOTST: PEND-OVERDUE severity').toBe('Medium');
});

test('9707: a programming slip in the spec', { tag: ['@case:9707'] }, () => {
  const order = undefined as unknown as { restore: () => void };
  order.restore();
});

test('9708: the order number follows the convention', { tag: ['@case:9708'] }, () => {
  expect('K3M9Q2AB1SOTST', 'order number').toMatch(/^[0-9A-Z]{8}\d+SOTST$/);
});

test('9709: the stage list is known', { tag: ['@case:9709'] }, () => {
  expect(['Pending Confirmation', 'In Transit'], 'stages').toContain('In Transit');
});
