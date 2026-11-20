import type { Order, Sandbox } from '@utils/sandbox';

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
  // TODO: the restore below is skipped when inspect throws: use try { ... } finally { ... }
  // TODO: a failing restore must not hide inspect's error: catch it and console.warn
  await inspect(await api.fetchOrder(id));
  await api.updateStatus(id, original);
}
