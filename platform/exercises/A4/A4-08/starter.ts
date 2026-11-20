export interface RetryOptions {
  /** Give up after this many ms. */
  timeout: number;
  /** Wait this many ms between two attempts. */
  interval: number;
  /** Called exactly once at the end, whether `fn` finally succeeded or not. */
  cleanup?: () => Promise<void> | void;
}

/**
 * Call `fn` until it succeeds or `timeout` has passed, waiting `interval` between attempts.
 * Gives up with: 'retryUntil gave up after <n> attempts in <timeout> ms: <last error message>'.
 */
export async function retryUntil<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  // TODO: a fixed 3 attempts, no waiting, no deadline, no cleanup — rewrite it to the contract
  for (let attempt = 1; attempt < 3; attempt += 1) {
    try {
      return await fn();
    } catch {
      // try again
    }
  }
  return await fn();
}
