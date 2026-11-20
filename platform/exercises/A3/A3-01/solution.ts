export type Row = { orderNumber: string; stage: string };

/** '  Order\n   Number ' → 'Order Number': trim, then one space for every run of whitespace. */
export function normalizeLabel(label: string): string {
  return label.trim().replace(/\s+/g, ' ');
}

/** Every label normalized, in the same order. */
export function normalizeLabels(labels: string[]): string[] {
  return labels.map(normalizeLabel);
}

/** The order number of each row. */
export function orderNumbers(rows: Row[]): string[] {
  return rows.map((row) => row.orderNumber);
}
