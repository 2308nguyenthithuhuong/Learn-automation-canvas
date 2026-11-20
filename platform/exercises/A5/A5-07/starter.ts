/** A row of a live feed. Some rows have no document id yet. */
export interface FeedRow {
  documentId?: string | null;
  status: string;
}

export interface OrderRow {
  id: string;
  status: string;
}

/** The document ids that are really there (no undefined, null or ''), in order. */
export function documentIds(rows: FeedRow[]): string[] {
  // TODO: `as string[]` silences TypeScript, and hides that null and '' slip through.
  // TODO: use .filter((id): id is string => ...) instead.
  return rows.map((row) => row.documentId).filter((id) => id !== undefined) as string[];
}

/** Is `value` an object with a string `id` and a string `status`? */
export function isOrderRow(value: unknown): boolean {
  // TODO: make the return type `value is OrderRow` and really check both fields
  return typeof value === 'object' && value !== null;
}

/** Only the values that are OrderRows. */
export function orderRows(values: unknown[]): OrderRow[] {
  // TODO: once isOrderRow is a type guard, no `as` is needed here
  return values.filter(isOrderRow) as OrderRow[];
}
