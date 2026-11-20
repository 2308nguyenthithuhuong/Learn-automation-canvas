export type Order = { id: string; status: string; quantity: number };

/** salesOrderNumber('RUN7Q', 1) === 'RUN7Q1SOTST' */
export function salesOrderNumber(run: string, index: number): string {
  return `${run}${index}SOTST`;
}

/** 'sales' -> 'SO', 'purchase' -> 'PO', anything else -> 'XX' */
export function orderSuffix(type: string): string {
  if (type === 'sales') return 'SO';
  if (type === 'purchase') return 'PO';
  return 'XX';
}

/** The sum of the `quantity` of every item. */
export function totalQuantity(items: { quantity: number }[]): number {
  let total = 0;
  for (const item of items) total += item.quantity;
  return total;
}

/** Only the orders whose status is 'Open'. */
export function openOrders(orders: Order[]): Order[] {
  return orders.filter((order) => order.status === 'Open');
}

/** A RegExp that matches `title` exactly, with optional spaces around it. */
export function exactTitle(title: string): RegExp {
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\s*${escaped}\\s*$`);
}
