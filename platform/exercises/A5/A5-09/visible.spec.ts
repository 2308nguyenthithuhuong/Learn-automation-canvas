import { expect, test } from '@playwright/test';
import { SandboxError as KitSandboxError } from '@utils/sandbox';
import { isFailure, quickApi, SandboxError, statusOf } from '@work';

test('work.ts re-exports the original SandboxError', () => {
  expect(SandboxError, 'this is a copy, not the class of @utils/sandbox').toBe(KitSandboxError);
});

test('a failed call is recognised as an API failure', async () => {
  const api = quickApi({ failingIds: { 'SO-1001': 500 } });
  const error = await api.fetchOrder('SO-1001').catch((e: unknown) => e);
  expect(isFailure(error)).toBe(true);
});

test('statusOf reads the status', async () => {
  expect(await statusOf(quickApi(), 'SO-1003')).toBe('In Transit');
});
