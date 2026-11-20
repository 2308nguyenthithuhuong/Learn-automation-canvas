import { createSandbox, SandboxError } from '@utils/sandbox';
import type { OrderStatus, Sandbox, SandboxOptions } from '@utils/sandbox';

export { SandboxError } from '@utils/sandbox';
export type { OrderStatus } from '@utils/sandbox';

/** A sandbox for quick checks: answers within a few ms unless told otherwise. */
export function quickApi(options: SandboxOptions = {}): Sandbox {
  return createSandbox({ delayMs: 5, ...options });
}

/** The status the API reports for an order. */
export async function statusOf(api: Sandbox, id: string): Promise<OrderStatus> {
  const order = await api.fetchOrder(id);
  return order.status;
}

/** Is this error a failed API call (and not some other bug)? */
export function isFailure(error: unknown): boolean {
  return error instanceof SandboxError;
}
