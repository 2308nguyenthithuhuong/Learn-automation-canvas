export type Target = { dashboard: string; keyField?: string; order: string };
export type Pair = [string, string];
export type Field = { label: string; value: string };

/** '<dashboard> / <keyField> = <order>'; keyField defaults to 'Order Number'. */
export function describeTarget(target: Target): string {
  // TODO 1: destructure in the parameter list: ({ dashboard, keyField = 'Order Number', order }: Target)
  return `${target.dashboard} / ${target.keyField} = ${target.order}`;
}

/** A [label, value] pair from the details panel as { label, value }. */
export function pairToField(pair: Pair): Field {
  // TODO 2: destructure in the parameter list: ([label, value]: Pair), return { label, value }
  return { label: pair[0], value: pair[0] };
}
