/** The suffix of an order type: sales → SO, purchase → PO, process → PR. Anything else is an error. */
export function orderSuffix(type: string): string {
  if (type === 'sales') {
    return 'SO';
  } else if (type === 'purchase') {
    return 'PO';
  } else if (type === 'process') {
    return 'PR';
  } else {
    throw new Error(`Unknown order type: '${type}'`);
  }
}

/** '1 item' for one, otherwise '<count> items'. */
export function itemLabel(count: number): string {
  return count === 1 ? '1 item' : `${count} items`;
}
