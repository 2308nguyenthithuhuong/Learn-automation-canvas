// Six values from an order. Do not change them.
export const orderId = 'SO-10001';
export const quantity = 12;
export const isPrioritized = false;
export const comment = null;
export let deliveredAt: string | undefined;
export const order = { id: 'SO-10001', quantity: 12 };

/** A readable type name: 'null' for null, 'array' for arrays, otherwise what typeof says. */
export function kindOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export const guesses = {
  orderId: 'string',
  quantity: 'number',
  isPrioritized: 'boolean',
  comment: 'object',
  deliveredAt: 'undefined',
  order: 'object',
};
