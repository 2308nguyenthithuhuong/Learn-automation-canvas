/**
 * A Promise that is fulfilled after `ms` milliseconds.
 *   await delay(300);   // continues ~300 ms later
 */
export function delay(ms: number): Promise<void> {
  // TODO: return new Promise((resolve) => ...) and let setTimeout call resolve after `ms`
  return Promise.resolve();
}
