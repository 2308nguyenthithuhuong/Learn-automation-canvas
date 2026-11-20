import { expect, test } from '@playwright/test';
import { createSandbox } from '@utils/sandbox';
import { readOrder } from '@work';

test('a readable order is returned', async () => {
  const api = createSandbox();
  expect(await readOrder(api, 'SO-1001')).toMatchObject({ id: 'SO-1001', status: 'Open' });
});

test('an HTTP 500 names the order and the cause', async () => {
  const api = createSandbox({ failingIds: { 'SO-1002': 500 } });
  await expect(readOrder(api, 'SO-1002')).rejects.toThrow(/SO-1002.*HTTP 500/);
});
