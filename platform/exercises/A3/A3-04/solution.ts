export type Target = { dashboard: string; keyField?: string; order: string };
export type Pair = [string, string];
export type Field = { label: string; value: string };

/** '<dashboard> / <keyField> = <order>'; keyField defaults to 'Order Number'. */
export function describeTarget({ dashboard, keyField = 'Order Number', order }: Target): string {
  return `${dashboard} / ${keyField} = ${order}`;
}

/** A [label, value] pair from the details panel as { label, value }. */
export function pairToField([label, value]: Pair): Field {
  return { label, value };
}
