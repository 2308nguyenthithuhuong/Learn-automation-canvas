// TODO: import through the alias '@utils/sandbox', not a relative path
import { createSandbox, type Sandbox, type SandboxOptions } from '../../kit/utils/sandbox';

// TODO: these two are copies of what '@utils/sandbox' already exports. Delete them and
// TODO: re-export the originals: export { SandboxError } from ... / export type { OrderStatus } from ...
export type OrderStatus = 'Open' | 'Confirmed' | 'In Transit' | 'Delivered' | 'Blocked' | 'Closed';

export class SandboxError extends Error {
  status = 0;
}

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
