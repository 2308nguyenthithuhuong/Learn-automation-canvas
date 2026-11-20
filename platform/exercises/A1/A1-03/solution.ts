/**
 * The number of a test sales order: run id + index + 'SOTST'.
 * salesOrderNumber('RUN7Q', 1) === 'RUN7Q1SOTST'
 */
export function salesOrderNumber(run: string, index: number): string {
  return `${run}${index}SOTST`;
}
