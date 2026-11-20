/**
 * May a test pick this order? Only when it is not delivered yet AND nobody prioritized it.
 */
export function isEligible(stage: string, isPrioritized: boolean): boolean {
  return stage !== 'Delivered' && !isPrioritized;
}
