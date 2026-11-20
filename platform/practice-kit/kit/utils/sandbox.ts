/**
 * The data sandbox: a small fake asynchronous order API, used by the async exercises (module A4)
 * in place of a real backend.
 *
 * Nothing here is random. How slow the API is and when it fails come only from the options, so a
 * spec can ask for "slow", "fails 3 times then works" or "never works" and always get exactly that.
 *
 *   const api = createSandbox({ delayMs: 200, failTimes: 3 });
 *   await api.fetchOrder('SO-1001');   // the first 3 calls reject with HTTP 500, the 4th resolves
 */

export type OrderStatus = 'Open' | 'Confirmed' | 'In Transit' | 'Delivered' | 'Blocked';

export interface Order {
  id: string;
  material: string;
  quantity: number;
  status: OrderStatus;
}

export type LoginForm = 'username-first' | 'classic';

export type SandboxMethod = 'fetchOrder' | 'updateStatus' | 'waitForLoginForm';

export interface SandboxOptions {
  /** The orders the API knows. Default: `DEFAULT_ORDERS`. */
  orders?: Order[];
  /** How long every call takes, in ms (default 50); or per order id (ids not listed: 50 ms). */
  delayMs?: number | Record<string, number>;
  /** The first N `fetchOrder` calls fail. `Infinity` = it never succeeds. */
  failTimes?: number;
  /** HTTP status of those failures (and of `failOn`). Default 500. */
  failWith?: number;
  /** `fetchOrder` of these ids always fails, with the given HTTP status. */
  failingIds?: Record<string, number>;
  /** The n-th calls (1-based) of a method that fail with `failWith`, e.g. `{ updateStatus: [2] }`. */
  failOn?: Partial<Record<'fetchOrder' | 'updateStatus', number[]>>;
  /** Which login form "appears" for `waitForLoginForm`. Default `'classic'`. */
  loginForm?: LoginForm | 'none';
  /** After how many ms the login form appears. Default 100. */
  loginDelayMs?: number;
}

export interface SandboxCall {
  method: SandboxMethod;
  id?: string;
  status?: OrderStatus;
  /** ms since the sandbox was created. */
  at: number;
}

export interface Sandbox {
  /** Read one order. The answer reflects the data at the moment the call was made. */
  fetchOrder(id: string): Promise<Order>;
  /** Change an order's status. The change is applied when the call completes. */
  updateStatus(id: string, status: OrderStatus): Promise<Order>;
  /** Resolves when that login form is shown; never settles for the other form. */
  waitForLoginForm(form: LoginForm): Promise<void>;
  /** Every call made so far, in order. */
  readonly calls: readonly SandboxCall[];
  /** How many calls of a method were made. */
  count(method: SandboxMethod): number;
  /** The most calls that were in flight at the same time. */
  readonly maxInFlight: number;
  /** Synchronous, instant look at an order, for checking results (not part of the "API"). */
  peek(id: string): Order | undefined;
}

const STATUS_TEXT: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

/** What a failed call rejects with. The message names the HTTP status only, not the order. */
export class SandboxError extends Error {
  readonly status: number;
  readonly method: SandboxMethod;

  constructor(status: number, method: SandboxMethod) {
    super(`HTTP ${status} ${STATUS_TEXT[status] ?? 'Error'}`);
    this.name = 'SandboxError';
    this.status = status;
    this.method = method;
  }
}

export const DEFAULT_ORDERS: readonly Order[] = [
  { id: 'SO-1001', material: 'MAT-100', quantity: 5, status: 'Open' },
  { id: 'SO-1002', material: 'MAT-200', quantity: 12, status: 'Confirmed' },
  { id: 'SO-1003', material: 'MAT-300', quantity: 1, status: 'In Transit' },
  { id: 'SO-1004', material: 'MAT-100', quantity: 40, status: 'Delivered' },
  { id: 'SO-1005', material: 'MAT-500', quantity: 7, status: 'Blocked' },
];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createSandbox(options: SandboxOptions = {}): Sandbox {
  const started = Date.now();
  const orders = new Map((options.orders ?? DEFAULT_ORDERS).map((o) => [o.id, { ...o }]));
  const calls: SandboxCall[] = [];
  const counts: Record<SandboxMethod, number> = { fetchOrder: 0, updateStatus: 0, waitForLoginForm: 0 };
  const failWith = options.failWith ?? 500;
  let inFlight = 0;
  let maxInFlight = 0;

  const delayFor = (id: string): number => {
    const d = options.delayMs;
    if (typeof d === 'number') return d;
    return d?.[id] ?? 50;
  };

  const record = (method: SandboxMethod, id?: string, status?: OrderStatus): number => {
    counts[method] += 1;
    calls.push({ method, id, status, at: Date.now() - started });
    return counts[method];
  };

  /** Run `body` after the call's delay, counting the call as in flight meanwhile. */
  const inFlightFor = async <T>(ms: number, body: () => T): Promise<T> => {
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    try {
      await wait(ms);
      return body();
    } finally {
      inFlight -= 1;
    }
  };

  return {
    fetchOrder(id: string): Promise<Order> {
      const n = record('fetchOrder', id);
      // A real server reads the data when the request arrives: take the snapshot now.
      const snapshot = orders.get(id);
      const copy = snapshot ? { ...snapshot } : undefined;
      const status =
        options.failingIds?.[id] ??
        (n <= (options.failTimes ?? 0) || options.failOn?.fetchOrder?.includes(n) ? failWith : undefined) ??
        (copy ? undefined : 404);
      return inFlightFor(delayFor(id), () => {
        if (status !== undefined || !copy) throw new SandboxError(status ?? 404, 'fetchOrder');
        return copy;
      });
    },

    updateStatus(id: string, status: OrderStatus): Promise<Order> {
      const n = record('updateStatus', id, status);
      const fails = options.failOn?.updateStatus?.includes(n) ?? false;
      return inFlightFor(delayFor(id), () => {
        const order = orders.get(id);
        if (!order) throw new SandboxError(404, 'updateStatus');
        if (fails) throw new SandboxError(failWith, 'updateStatus');
        order.status = status;
        return { ...order };
      });
    },

    waitForLoginForm(form: LoginForm): Promise<void> {
      record('waitForLoginForm');
      if ((options.loginForm ?? 'classic') !== form) return new Promise<void>(() => undefined);
      return wait(options.loginDelayMs ?? 100);
    },

    get calls() {
      return calls;
    },
    count: (method) => counts[method],
    get maxInFlight() {
      return maxInFlight;
    },
    peek: (id) => {
      const order = orders.get(id);
      return order ? { ...order } : undefined;
    },
  };
}
