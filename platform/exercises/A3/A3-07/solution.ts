export type Pair = [string, string];

/** [label, value] pairs → { label: value }. A later pair wins over an earlier one. */
export function toRecord(pairs: Pair[]): Record<string, string> {
  return Object.fromEntries(pairs);
}

/** { label: value } → [label, value] pairs, in order. */
export function toPairs(record: Record<string, string>): Pair[] {
  return Object.entries(record);
}

/** The labels of `after` whose value differs from `before` (new labels count too), in the order of `after`. */
export function changedFields(before: Record<string, string>, after: Record<string, string>): string[] {
  return Object.entries(after)
    .filter(([label, value]) => before[label] !== value)
    .map(([label]) => label);
}
