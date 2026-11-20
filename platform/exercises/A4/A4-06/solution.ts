import type { Order, Sandbox } from '@utils/sandbox';

/**
 * All orders of `ids`, in the same order, fetched at the same time.
 */
export async function fetchOrders(api: Sandbox, ids: string[]): Promise<Order[]> {
  return await Promise.all(ids.map((id) => api.fetchOrder(id)));
}

/**
 * The summed quantity of the orders of `ids`.
 */
export async function totalQuantity(api: Sandbox, ids: string[]): Promise<number> {
  const orders = await fetchOrders(api, ids);
  return orders.reduce((sum, order) => sum + order.quantity, 0);
}
