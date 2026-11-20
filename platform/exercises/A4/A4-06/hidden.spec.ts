import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { fetchOrders, totalQuantity } from '@work';

test('the slowest order first: results keep the order of ids', async () => {
  const delayMs = { 'SO-1005': 900, 'SO-1004': 100, 'SO-1002': 400, 'SO-1001': 250 };
  const api = createSandbox({ delayMs });
  const started = Date.now();
  const orders = await fetchOrders(api, ['SO-1005', 'SO-1004', 'SO-1002', 'SO-1001']);
  const elapsed = Date.now() - started;
  expect(orders.map((o) => o.id)).toEqual(['SO-1005', 'SO-1004', 'SO-1002', 'SO-1001']);
  expect(api.maxInFlight).toBe(4);
  // One by one: 1650 ms. Side by side: ~900 ms (the slowest). Generous margin for a busy machine.
  expect(elapsed).toBeLessThan(1_500);
});

test('five orders, total quantity, all in flight together', async () => {
  const api = createSandbox({ delayMs: 300 });
  expect(await totalQuantity(api, ['SO-1001', 'SO-1002', 'SO-1003', 'SO-1004', 'SO-1005'])).toBe(65);
  expect(api.maxInFlight).toBe(5);
  expect(api.count('fetchOrder')).toBe(5);
});

test('an empty list', async () => {
  const api = createSandbox();
  expect(await fetchOrders(api, [])).toEqual([]);
  expect(await totalQuantity(api, [])).toBe(0);
});

test('one failing order makes the whole call fail', async () => {
  const api = createSandbox({ failingIds: { 'SO-1002': 500 } });
  await expect(fetchOrders(api, ['SO-1001', 'SO-1002'])).rejects.toThrow('HTTP 500');
});
