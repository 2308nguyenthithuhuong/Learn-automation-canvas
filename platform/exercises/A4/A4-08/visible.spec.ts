import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { retryUntil } from '@work';

test('an API that is right on the 4th attempt', async () => {
  const api = createSandbox({ failTimes: 3, delayMs: 30 });
  const order = await retryUntil(() => api.fetchOrder('SO-1001'), { timeout: 8_000, interval: 100 });
  expect(order.id).toBe('SO-1001');
  expect(api.count('fetchOrder')).toBe(4);
});

test('an API that is never right gives up on time', async () => {
  const api = createSandbox({ failTimes: Infinity, delayMs: 20 });
  const started = Date.now();
  await expect(retryUntil(() => api.fetchOrder('SO-1001'), { timeout: 1_000, interval: 100 })).rejects.toThrow(
    /after \d+ attempt.*HTTP 500/,
  );
  const elapsed = Date.now() - started;
  expect(elapsed, 'gave up before the timeout').toBeGreaterThanOrEqual(950);
  expect(elapsed, 'gave up far too late').toBeLessThan(3_000);
});
