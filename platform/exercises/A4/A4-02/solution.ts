import type { Sandbox } from '@utils/sandbox';

/**
 * One line about an order, e.g. 'SO-1001: 5 x MAT-100 (Open)'. Also printed with console.log.
 */
export async function orderSummary(api: Sandbox, id: string): Promise<string> {
  const order = await api.fetchOrder(id);
  const line = `${order.id}: ${order.quantity} x ${order.material} (${order.status})`;
  console.log(line);
  return line;
}
