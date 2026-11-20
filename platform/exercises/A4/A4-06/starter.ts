import type { Order, Sandbox } from '@utils/sandbox';

/**
 * All orders of `ids`, in the same order, fetched at the same time.
 */
export async function fetchOrders(api: Sandbox, ids: string[]): Promise<Order[]> {
  // TODO: this waits for each order before asking for the next one. Use Promise.all + map.
  const orders: Order[] = [];
  for (const id of ids) {
    orders.push(await api.fetchOrder(id));
  }
  return orders;
}

/**
 * The summed quantity of the orders of `ids`.
 */
export async function totalQuantity(api: Sandbox, ids: string[]): Promise<number> {
  const orders = await fetchOrders(api, ids);
  // TODO: add up the quantities
  return orders.length;
}
