export type FilterRule = { property: string; operator: string; value: string };

// TODO 1: add the Plant rule and the Order Number rule (see the lesson), in that order
export const rules: FilterRule[] = [
  { property: 'Stage', operator: 'Is', value: 'In Transit' },
];

/** Add `rule` at the end of `list` and return how many rules the list has now. */
export function addRule(list: FilterRule[], rule: FilterRule): number {
  // TODO 2: push the rule, then return the length
  return 0;
}

/** The first and the last rule of a non-empty list. */
export function firstAndLast(list: FilterRule[]): [FilterRule, FilterRule] {
  // TODO 3: the last one is list[list.length - 1]
  return [list[0], list[0]];
}
