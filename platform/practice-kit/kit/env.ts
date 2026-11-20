/**
 * Environment facts for practice specs — the same role a real suite's `env.ts` plays.
 */

/** Which environment the run targets. The practice platform only has one. */
export const ENVIRONMENT = (process.env.E2E_ENV ?? 'practice-test').toLowerCase();

/** `E2E_FAST=1` caps long waits while you are still developing a spec. */
export const FAST = process.env.E2E_FAST === '1';
const FAST_CAP_MS = 20_000;

/** A wait's budget: `ms` normally, capped in fast mode. Use it for every long wait a spec owns. */
export function patience(ms: number): number {
  return FAST ? Math.min(ms, FAST_CAP_MS) : ms;
}
