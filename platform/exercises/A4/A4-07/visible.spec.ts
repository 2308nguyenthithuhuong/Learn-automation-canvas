import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { detectLoginForm } from '@work';

test('the username-first form is detected', async () => {
  const api = createSandbox({ loginForm: 'username-first', loginDelayMs: 200 });
  expect(await detectLoginForm(api, 3_000)).toBe('username-first');
});

test('the classic form is detected', async () => {
  const api = createSandbox({ loginForm: 'classic', loginDelayMs: 200 });
  expect(await detectLoginForm(api, 3_000)).toBe('classic');
});
