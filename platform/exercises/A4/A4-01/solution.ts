/**
 * A Promise that is fulfilled after `ms` milliseconds.
 *   await delay(300);   // continues ~300 ms later
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
