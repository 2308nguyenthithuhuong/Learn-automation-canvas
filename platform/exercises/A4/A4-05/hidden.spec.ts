import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { inspectWhileBlocked } from '@work';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The status changes the API received, in order. */
const updates = (api: ReturnType<typeof createSandbox>) => api.calls.filter((c) => c.method === 'updateStatus').map((c) => c.status);

test('success: cleanup puts back In Transit', async () => {
  const api = createSandbox({ delayMs: 120 });
  await inspectWhileBlocked(api, 'SO-1003', async () => undefined);
  expect(api.peek('SO-1003')?.status).toBe('In Transit');
  expect(updates(api)).toEqual(['Blocked', 'In Transit']);
});

test('failure: cleanup was called and the check error comes out unchanged', async () => {
  const api = createSandbox({ delayMs: 120 });
  const boom = new Error('quantity mismatch on SO-1002');
  await expect(inspectWhileBlocked(api, 'SO-1002', async () => { throw boom; })).rejects.toBe(boom);
  expect(updates(api), 'cleanup was not called').toEqual(['Blocked', 'Confirmed']);
  expect(api.peek('SO-1002')?.status).toBe('Confirmed');
});

test('a slow check still sees the order blocked (cleanup waits for it)', async () => {
  const api = createSandbox({ delayMs: 60 });
  let seen = '';
  await inspectWhileBlocked(api, 'SO-1004', async () => {
    await sleep(400);
    seen = api.peek('SO-1004')?.status ?? '';
  });
  expect(seen, 'the order was restored before the check had finished').toBe('Blocked');
  expect(api.peek('SO-1004')?.status).toBe('Delivered');
});

test('a failed restore does not hide the check error', async () => {
  const api = createSandbox({ failOn: { updateStatus: [2] }, failWith: 503 });
  await expect(inspectWhileBlocked(api, 'SO-1001', async () => { throw new Error('real failure'); })).rejects.toThrow('real failure');
  expect(api.count('updateStatus'), 'cleanup was not attempted').toBe(2);
});

test('a failed restore after a passing check is only a warning', async () => {
  const api = createSandbox({ failOn: { updateStatus: [2] } });
  await expect(inspectWhileBlocked(api, 'SO-1001', async () => undefined)).resolves.toBeUndefined();
  expect(api.count('updateStatus')).toBe(2);
});
