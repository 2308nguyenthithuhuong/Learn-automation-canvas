import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { orderSummary } from '@work';

test('summary of SO-1001', async () => {
  const api = createSandbox({ delayMs: 200 });
  expect(await orderSummary(api, 'SO-1001')).toBe('SO-1001: 5 x MAT-100 (Open)');
});
