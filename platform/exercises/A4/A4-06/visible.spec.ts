import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { fetchOrders, totalQuantity } from '@work';

test('three orders are fetched side by side, in order', async () => {
  const api = createSandbox({ delayMs: 500 });
  const started = Date.now();
  const orders = await fetchOrders(api, ['SO-1001', 'SO-1002', 'SO-1003']);
  const elapsed = Date.now() - started;
  expect(orders.map((o) => o.id)).toEqual(['SO-1001', 'SO-1002', 'SO-1003']);
  expect(api.maxInFlight, 'the calls ran one after the other').toBe(3);
  expect(elapsed, 'three calls of 500 ms took as long as running them one by one').toBeLessThan(1_300);
});

test('total quantity of three orders', async () => {
  const api = createSandbox();
  expect(await totalQuantity(api, ['SO-1001', 'SO-1002', 'SO-1003'])).toBe(18);
});
