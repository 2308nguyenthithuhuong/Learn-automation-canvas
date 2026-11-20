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
  return rows.map((row) => row.documentId).filter((id): id is string => !!id);
}

/** Is `value` an object with a string `id` and a string `status`? */
export function isOrderRow(value: unknown): value is OrderRow {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    'status' in value &&
    typeof value.status === 'string'
  );
}

/** Only the values that are OrderRows. */
export function orderRows(values: unknown[]): OrderRow[] {
  return values.filter(isOrderRow);
}
