import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { orderSummary } from '@work';

const cases: [string, string][] = [
  ['SO-1002', 'SO-1002: 12 x MAT-200 (Confirmed)'],
  ['SO-1003', 'SO-1003: 1 x MAT-300 (In Transit)'],
  ['SO-1005', 'SO-1005: 7 x MAT-500 (Blocked)'],
];

for (const [id, expected] of cases) {
  test(`summary of ${id} from a slow API`, async () => {
    const api = createSandbox({ delayMs: 400 });
    expect(await orderSummary(api, id)).toBe(expected);
    expect(api.count('fetchOrder'), 'the order should be read exactly once').toBe(1);
  });
}

test('summary of an order that only exists in this test', async () => {
  const api = createSandbox({ orders: [{ id: 'SO-7788', material: 'MAT-X9', quantity: 250, status: 'Delivered' }] });
  expect(await orderSummary(api, 'SO-7788')).toBe('SO-7788: 250 x MAT-X9 (Delivered)');
});
