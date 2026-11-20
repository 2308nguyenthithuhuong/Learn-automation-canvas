import { expect, test } from '@playwright/test';
import { delay } from '@work';

test('delay(300) waits about 300 ms', async () => {
  const started = Date.now();
  await delay(300);
  const elapsed = Date.now() - started;
  expect(elapsed, 'delay(300) finished too early').toBeGreaterThanOrEqual(290);
  expect(elapsed, 'delay(300) took far too long').toBeLessThan(2_300);
});
