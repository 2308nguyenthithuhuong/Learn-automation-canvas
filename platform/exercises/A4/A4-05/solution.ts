import type { Order, Sandbox } from '@utils/sandbox';

async function restoreQuietly(restore: () => Promise<unknown>, what: string): Promise<void> {
  try {
    await restore();
  } catch (error) {
    console.warn(`[cleanup] ${what} was not restored: ${String(error)}`);
  }
}

/**
 * Block an order for the time `inspect` runs, then always put its original status back.
 * If `inspect` throws, that same error is thrown. A failed restore is only logged.
 */
export async function inspectWhileBlocked(
  api: Sandbox,
  id: string,
  inspect: (order: Order) => Promise<void>,
): Promise<void> {
  const original = (await api.fetchOrder(id)).status;
  await api.updateStatus(id, 'Blocked');
  try {
    return await inspect(await api.fetchOrder(id));
  } finally {
    await restoreQuietly(() => api.updateStatus(id, original), `status of ${id}`);
  }
}
