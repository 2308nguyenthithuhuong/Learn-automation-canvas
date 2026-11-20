import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { retryUntil } from '@work';

/** Run `retryUntil` expecting it to give up; returns the error and how long it took. */
async function giveUp(run: () => Promise<unknown>): Promise<{ error: Error; elapsed: number }> {
  const started = Date.now();
  try {
    await run();
  } catch (error) {
    expect(error).toBeInstanceOf(Error);
    return { error: error as Error, elapsed: Date.now() - started };
  }
  throw new Error('retryUntil should have given up, but it resolved');
}

const attemptsIn = (message: string) => Number(/after (\d+) attempt/.exec(message)?.[1] ?? NaN);

test('right on the 4th attempt: waits the interval in between, cleans up once', async () => {
  const api = createSandbox({ failTimes: 3, delayMs: 20 });
  let cleanups = 0;
  const started = Date.now();
  const order = await retryUntil(() => api.fetchOrder('SO-1003'), { timeout: 10_000, interval: 250, cleanup: () => { cleanups += 1; } });
  const elapsed = Date.now() - started;
  expect(order).toMatchObject({ id: 'SO-1003', status: 'In Transit' });
  expect(api.count('fetchOrder')).toBe(4);
  expect(elapsed, 'three waits of 250 ms should sit between the four attempts').toBeGreaterThanOrEqual(3 * 250 - 30);
  expect(elapsed, 'took far too long').toBeLessThan(5_000);
  expect(cleanups, 'cleanup should run exactly once').toBe(1);
});

test('never right (1.5 s / 200 ms): on time, honest attempt count, last error, cleanup once', async () => {
  const api = createSandbox({ failTimes: Infinity, failWith: 503, delayMs: 30 });
  let cleanups = 0;
  const { error, elapsed } = await giveUp(() =>
    retryUntil(() => api.fetchOrder('SO-1002'), { timeout: 1_500, interval: 200, cleanup: async () => { cleanups += 1; } }),
  );
  expect(elapsed, 'gave up before the timeout').toBeGreaterThanOrEqual(1_450);
  expect(elapsed, 'gave up far too late').toBeLessThan(1_500 + 2_000);
  expect(error.message).toContain('HTTP 503');
  const attempts = attemptsIn(error.message);
  expect(attempts, 'the message should say "after <n> attempt(s)"').toBe(api.count('fetchOrder'));
  // ~1500 / (200 + 30) ≈ 7-8 attempts; a busy machine makes fewer, never more than timeout / interval + 2.
  expect(attempts).toBeGreaterThanOrEqual(3);
  expect(attempts, 'retried without waiting the interval').toBeLessThanOrEqual(1_500 / 200 + 2);
  expect(cleanups, 'cleanup should run exactly once').toBe(1);
});

test('right at the first attempt: no waiting at all', async () => {
  const api = createSandbox({ delayMs: 10 });
  let cleanups = 0;
  const started = Date.now();
  await retryUntil(() => api.fetchOrder('SO-1004'), { timeout: 10_000, interval: 3_000, cleanup: () => { cleanups += 1; } });
  expect(Date.now() - started, 'waited although the first attempt succeeded').toBeLessThan(1_500);
  expect(api.count('fetchOrder')).toBe(1);
  expect(cleanups).toBe(1);
});

test('an interval longer than the timeout never overshoots the deadline', async () => {
  const api = createSandbox({ failTimes: Infinity, delayMs: 10 });
  const { error, elapsed } = await giveUp(() => retryUntil(() => api.fetchOrder('SO-1001'), { timeout: 800, interval: 5_000 }));
  expect(elapsed).toBeGreaterThanOrEqual(750);
  expect(elapsed, 'waited the whole interval past the deadline').toBeLessThan(2_500);
  expect(attemptsIn(error.message)).toBe(api.count('fetchOrder'));
});

test('works with any function, not only the API', async () => {
  let calls = 0;
  const value = await retryUntil(
    async () => {
      calls += 1;
      if (calls < 3) throw new Error(`not yet (${calls})`);
      return calls * 10;
    },
    { timeout: 5_000, interval: 50 },
  );
  expect(value).toBe(30);
});
