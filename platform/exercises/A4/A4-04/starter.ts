import type { Order, Sandbox } from '@utils/sandbox';

/**
 * Read an order. When the API fails, throw an Error that names the order and the reason,
 * e.g. 'Could not read order SO-1002: HTTP 500 Internal Server Error', with the API error as `cause`.
 */
export async function readOrder(api: Sandbox, id: string): Promise<Order> {
  // TODO: wrap the call in try { ... } catch (error) { throw new Error(`...${id}...`, { cause: error }); }
  return await api.fetchOrder(id);
}
