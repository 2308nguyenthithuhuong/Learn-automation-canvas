// Six values from an order. Do not change them.
export const orderId = 'SO-10001';
export const quantity = 12;
export const isPrioritized = false;
export const comment = null;
export let deliveredAt: string | undefined;
export const order = { id: 'SO-10001', quantity: 12 };

/** A readable type name: 'null' for null, 'array' for arrays, otherwise what typeof says. */
export function kindOf(value: unknown): string {
  // TODO 2: return 'null' for null and 'array' for an array (Array.isArray) before falling back to typeof
  return typeof value;
}

// TODO 1: write what you think `typeof` returns for each value, e.g. orderId: 'string'
export const guesses = {
  orderId: '',
  quantity: '',
  isPrioritized: '',
  comment: '',
  deliveredAt: '',
  order: '',
};
