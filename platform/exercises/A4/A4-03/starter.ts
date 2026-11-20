import type { OrderStatus, Sandbox } from '@utils/sandbox';

/**
 * Mark an order Delivered, then read it back and return the status the API now reports.
 */
export async function deliverAndConfirm(api: Sandbox, id: string): Promise<OrderStatus> {
  api.updateStatus(id, 'Delivered');
  const order = api.fetchOrder(id);
  console.log('order after the update:', order);
  return (await order).status;
}

/**
 * Block every order in `ids`. When this returns, all of them must already be Blocked.
 * Returns how many orders were blocked.
 */
export async function blockAll(api: Sandbox, ids: string[]): Promise<number> {
  let blocked = 0;
  for (const id of ids) {
    api.updateStatus(id, 'Blocked');
    blocked += 1;
  }
  return blocked;
}
