export type FilterRule = { property: string; operator: string; value: string };

export const rules: FilterRule[] = [
  { property: 'Stage', operator: 'Is', value: 'In Transit' },
  { property: 'Plant', operator: 'Is', value: 'P100' },
  { property: 'Order Number', operator: 'Contains', value: '4500' },
];

/** Add `rule` at the end of `list` and return how many rules the list has now. */
export function addRule(list: FilterRule[], rule: FilterRule): number {
  list.push(rule);
  return list.length;
}

/** The first and the last rule of a non-empty list. */
export function firstAndLast(list: FilterRule[]): [FilterRule, FilterRule] {
  return [list[0], list[list.length - 1]];
}
