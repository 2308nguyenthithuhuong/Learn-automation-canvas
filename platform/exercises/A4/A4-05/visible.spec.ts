import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { inspectWhileBlocked } from '@work';

test('the order is blocked during the check and restored after it', async () => {
  const api = createSandbox();
  await inspectWhileBlocked(api, 'SO-1001', async (order) => {
    expect(order.status).toBe('Blocked');
  });
  expect(api.peek('SO-1001')?.status).toBe('Open');
});

test('the order is restored even when the check fails', async () => {
  const api = createSandbox();
  await expect(
    inspectWhileBlocked(api, 'SO-1001', async () => {
      throw new Error('the check failed');
    }),
  ).rejects.toThrow('the check failed');
  expect(api.peek('SO-1001')?.status, 'cleanup did not run').toBe('Open');
});
