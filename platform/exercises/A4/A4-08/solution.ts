export interface RetryOptions {
  /** Give up after this many ms. */
  timeout: number;
  /** Wait this many ms between two attempts. */
  interval: number;
  /** Called exactly once at the end, whether `fn` finally succeeded or not. */
  cleanup?: () => Promise<void> | void;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Call `fn` until it succeeds or `timeout` has passed, waiting `interval` between attempts.
 * Gives up with: 'retryUntil gave up after <n> attempts in <timeout> ms: <last error message>'.
 */
export async function retryUntil<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  const { timeout, interval, cleanup } = options;
  const deadline = Date.now() + timeout;
  let attempts = 0;
  let lastError: unknown;
  try {
    while (true) {
      attempts += 1;
      try {
        return await fn();
      } catch (error) {
        lastError = error;
      }
      const left = deadline - Date.now();
      if (left <= 0) break;
      await delay(Math.min(interval, left));
    }
    const reason = lastError instanceof Error ? lastError.message : String(lastError);
    throw new Error(`retryUntil gave up after ${attempts} attempts in ${timeout} ms: ${reason}`, { cause: lastError });
  } finally {
    await cleanup?.();
  }
}
