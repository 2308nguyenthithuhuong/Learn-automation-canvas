import { expect, test } from '@playwright/test';
import { createSandbox, SandboxError } from '@utils/sandbox';
import { readOrder } from '@work';

async function failure(promise: Promise<unknown>): Promise<Error> {
  try {
    await promise;
  } catch (error) {
    expect(error, 'readOrder should throw an Error').toBeInstanceOf(Error);
    return error as Error;
  }
  throw new Error('readOrder should have failed, but it resolved');
}

test('readable orders are returned unchanged', async () => {
  const api = createSandbox({ delayMs: 200 });
  expect(await readOrder(api, 'SO-1004')).toEqual({ id: 'SO-1004', material: 'MAT-100', quantity: 40, status: 'Delivered' });
});

const failures: [string, string, number][] = [
  ['HTTP 503', 'SO-1003', 503],
  ['HTTP 500 on another order', 'SO-1005', 500],
];

for (const [what, id, status] of failures) {
  test(`${what} names ${id} and keeps the cause`, async () => {
    const api = createSandbox({ failingIds: { [id]: status } });
    const error = await failure(readOrder(api, id));
    expect(error.message).toContain(id);
    expect(error.message).toContain(String(status));
    expect(error.cause, 'the API error should be kept as `cause`').toBeInstanceOf(SandboxError);
    expect((error.cause as SandboxError).status).toBe(status);
  });
}

test('an unknown order (HTTP 404) names the order', async () => {
  const api = createSandbox();
  const error = await failure(readOrder(api, 'SO-4040'));
  expect(error.message).toContain('SO-4040');
  expect(error.message).toContain('404');
  expect(error.cause).toBeInstanceOf(SandboxError);
});

test('a temporary failure is reported, not hidden', async () => {
  const api = createSandbox({ failTimes: 1, failWith: 502 });
  const error = await failure(readOrder(api, 'SO-1001'));
  expect(error.message).toMatch(/SO-1001.*502/);
});
