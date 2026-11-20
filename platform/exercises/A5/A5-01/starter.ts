export type Order = { id: string; status: string; quantity: number };

// TODO: replace every `any` below with a real type, and give each function a return type.

/** salesOrderNumber('RUN7Q', 1) === 'RUN7Q1SOTST' */
export function salesOrderNumber(run: any, index: any): any {
  return `${run}${index}SOTST`;
}

/** 'sales' -> 'SO', 'purchase' -> 'PO', anything else -> 'XX' */
export function orderSuffix(type: any): any {
  if (type === 'sales') return 'SO';
  if (type === 'purchase') return 'PO';
  return 'XX';
}

/** The sum of the `quantity` of every item. */
export function totalQuantity(items: any): any {
  let total = 0;
  for (const item of items) total += item.quantity;
  return total;
}

/** Only the orders whose status is 'Open'. */
export function openOrders(orders: any): any {
  return orders.filter((order: any) => order.status === 'Open');
}

/** A RegExp that matches `title` exactly, with optional spaces around it. */
export function exactTitle(title: any): any {
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\s*${escaped}\\s*$`);
}
