export type Pair = [string, string];

/** [label, value] pairs → { label: value }. A later pair wins over an earlier one. */
export function toRecord(pairs: Pair[]): Record<string, string> {
  // TODO 1: Object.fromEntries(pairs)
  return {};
}

/** { label: value } → [label, value] pairs, in order. */
export function toPairs(record: Record<string, string>): Pair[] {
  // TODO 2: Object.entries(record)
  return [];
}

/** The labels of `after` whose value differs from `before` (new labels count too), in the order of `after`. */
export function changedFields(before: Record<string, string>, after: Record<string, string>): string[] {
  // TODO 3: Object.entries(after).filter(([label, value]) => ...).map(([label]) => label)
  return Object.keys(after);
}
