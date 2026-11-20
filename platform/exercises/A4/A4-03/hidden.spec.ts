import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { blockAll, deliverAndConfirm } from '@work';

for (const id of ['SO-1002', 'SO-1003', 'SO-1005']) {
  test(`deliverAndConfirm(${id}) on a slow API`, async () => {
    const api = createSandbox({ delayMs: 300 });
    expect(await deliverAndConfirm(api, id)).toBe('Delivered');
    expect(api.peek(id)?.status).toBe('Delivered');
  });
}

test('blockAll on four orders with different delays', async () => {
  const ids = ['SO-1001', 'SO-1002', 'SO-1003', 'SO-1004'];
  const api = createSandbox({ delayMs: { 'SO-1001': 250, 'SO-1002': 50, 'SO-1003': 300, 'SO-1004': 100 } });
  expect(await blockAll(api, ids)).toBe(4);
  for (const id of ids) expect(api.peek(id)?.status, `${id} was not blocked yet`).toBe('Blocked');
});

test('blockAll of an empty list blocks nothing', async () => {
  const api = createSandbox();
  expect(await blockAll(api, [])).toBe(0);
  expect(api.count('updateStatus')).toBe(0);
});
