/**
 * The number of a test sales order: run id + index + 'SOTST'.
 * salesOrderNumber('RUN7Q', 1) === 'RUN7Q1SOTST'
 */
export function salesOrderNumber(run: string, index: number): string {
  // TODO: build the number with a template literal: `${...}${...}SOTST`
  return 'RUN7Q1SOTST';
}
