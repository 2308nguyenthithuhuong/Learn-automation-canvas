/** The suffix of an order type. */
function suffixOf(type: string): string {
  if (type === 'sales') {
    return 'SO';
  } else if (type === 'purchase') {
    return 'PO';
  } else if (type === 'process') {
    return 'PR';
  } else if (type === 'transfer') {
    return 'ST';
  } else {
    throw new Error(`Unknown order type: '${type}'`);
  }
}

/**
 * The number of a test order: `<run><index><suffix>TST`.
 *   sales → SO, purchase → PO, process → PR, transfer → ST
 * orderNumber('RUN7Q', 1, 'sales') === 'RUN7Q1SOTST'
 *
 * Throws for an unknown type, an empty run, or an index below 1.
 */
export function orderNumber(run: string, index: number, type: string): string {
  if (run === '') {
    throw new Error('The run id must not be empty');
  }
  if (index < 1) {
    throw new Error(`The index must be 1 or more, got ${index}`);
  }
  const suffix = suffixOf(type);
  return `${run}${index}${suffix}TST`;
}
