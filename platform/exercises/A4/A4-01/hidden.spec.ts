import { expect, test } from '@playwright/test';
import { delay } from '@work';

// Timers never fire early, but the clock may round by a few ms; the machine may also be busy.
for (const ms of [120, 450, 800]) {
  test(`delay(${ms}) waits at least ${ms} ms`, async () => {
    const started = Date.now();
    await delay(ms);
    const elapsed = Date.now() - started;
    expect(elapsed, `delay(${ms}) finished too early`).toBeGreaterThanOrEqual(ms - 10);
    expect(elapsed, `delay(${ms}) took far too long`).toBeLessThan(ms + 2_000);
  });
}

test('delay returns a Promise of nothing', async () => {
  const pending = delay(0);
  expect(pending).toBeInstanceOf(Promise);
  expect(await pending).toBeUndefined();
});

test('two delays started together run side by side', async () => {
  const started = Date.now();
  await Promise.all([delay(600), delay(600)]);
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThanOrEqual(590);
  expect(elapsed, 'the two delays added up instead of overlapping').toBeLessThan(1_150);
});
