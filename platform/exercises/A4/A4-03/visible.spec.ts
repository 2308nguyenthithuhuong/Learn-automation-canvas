import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { blockAll, deliverAndConfirm } from '@work';

test('deliverAndConfirm reports the new status', async () => {
  const api = createSandbox({ delayMs: 150 });
  expect(await deliverAndConfirm(api, 'SO-1001')).toBe('Delivered');
});

test('blockAll has blocked every order when it returns', async () => {
  const api = createSandbox({ delayMs: 150 });
  expect(await blockAll(api, ['SO-1001', 'SO-1002'])).toBe(2);
  expect(api.peek('SO-1001')?.status).toBe('Blocked');
  expect(api.peek('SO-1002')?.status).toBe('Blocked');
});
