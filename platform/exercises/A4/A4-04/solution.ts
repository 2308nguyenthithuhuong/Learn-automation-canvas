import type { Order, Sandbox } from '@utils/sandbox';

/**
 * Read an order. When the API fails, throw an Error that names the order and the reason,
 * e.g. 'Could not read order SO-1002: HTTP 500 Internal Server Error', with the API error as `cause`.
 */
export async function readOrder(api: Sandbox, id: string): Promise<Order> {
  try {
    return await api.fetchOrder(id);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read order ${id}: ${reason}`, { cause: error });
  }
}
