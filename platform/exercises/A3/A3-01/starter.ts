export type Row = { orderNumber: string; stage: string };

/** '  Order\n   Number ' → 'Order Number': trim, then one space for every run of whitespace. */
export function normalizeLabel(label: string): string {
  // TODO 1: also collapse inner whitespace: .replace(/\s+/g, ' ')
  return label.trim();
}

/** Every label normalized, in the same order. */
export function normalizeLabels(labels: string[]): string[] {
  // TODO 2: return labels.map(...)
  return labels;
}

/** The order number of each row. */
export function orderNumbers(rows: Row[]): string[] {
  // TODO 3: map each row to row.orderNumber
  return [];
}
