/** The suffix of an order type: sales → SO, purchase → PO, process → PR. Anything else is an error. */
export function orderSuffix(type: string): string {
  // TODO 1: return 'PO' for 'purchase' and 'PR' for 'process' with else if
  // TODO 2: in the final else, throw new Error(...) whose message contains `type`
  if (type === 'sales') {
    return 'SO';
  }
  return 'SO';
}

/** '1 item' for one, otherwise '<count> items'. */
export function itemLabel(count: number): string {
  // TODO 3: use a ternary: count === 1 ? ... : ...
  return `${count} items`;
}
