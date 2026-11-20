/**
 * The number of a test order: `<run><index><suffix>TST`.
 *   sales → SO, purchase → PO, process → PR, transfer → ST
 * orderNumber('RUN7Q', 1, 'sales') === 'RUN7Q1SOTST'
 *
 * Throws for an unknown type, an empty run, or an index below 1.
 */
export function orderNumber(run: string, index: number, type: string): string {
  // TODO 1: throw when run is empty or index is below 1

  // TODO 2: pick the suffix for the type (SO / PO / PR / ST); throw for any other type
  const suffix = 'SO';

  // TODO 3: build the number with a template literal
  return run + index + suffix;
}
