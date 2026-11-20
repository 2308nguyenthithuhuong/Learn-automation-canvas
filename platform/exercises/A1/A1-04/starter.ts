/**
 * May a test pick this order? Only when it is not delivered yet AND nobody prioritized it.
 */
export function isEligible(stage: string, isPrioritized: boolean): boolean {
  // TODO: also require that the order is not prioritized (combine both conditions with &&)
  return stage !== 'Delivered';
}
