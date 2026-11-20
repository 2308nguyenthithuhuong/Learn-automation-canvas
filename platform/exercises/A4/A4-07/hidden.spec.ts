import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { detectLoginForm } from '@work';

test('a slow classic form still wins before the timeout', async () => {
  const api = createSandbox({ loginForm: 'classic', loginDelayMs: 900 });
  expect(await detectLoginForm(api, 4_000)).toBe('classic');
  expect(api.count('waitForLoginForm'), 'both forms should be awaited together').toBe(2);
});

test('an instant username-first form', async () => {
  const api = createSandbox({ loginForm: 'username-first', loginDelayMs: 0 });
  const started = Date.now();
  expect(await detectLoginForm(api, 4_000)).toBe('username-first');
  expect(Date.now() - started, 'the answer should not wait for the timeout').toBeLessThan(2_000);
});

test('no form at all: fails on time with a clear message', async () => {
  const api = createSandbox({ loginForm: 'none' });
  const started = Date.now();
  await expect(detectLoginForm(api, 1_200)).rejects.toThrow(/no login form.*1200/i);
  const elapsed = Date.now() - started;
  expect(elapsed, 'gave up before the timeout').toBeGreaterThanOrEqual(1_150);
  expect(elapsed, 'gave up far too late').toBeLessThan(3_500);
});

test('a form that appears after the timeout is too late', async () => {
  const api = createSandbox({ loginForm: 'classic', loginDelayMs: 2_000 });
  await expect(detectLoginForm(api, 600)).rejects.toThrow(/no login form.*600/i);
});
