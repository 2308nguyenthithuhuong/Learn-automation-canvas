export type FilterRule = {
  property: string;
  operator: string;
  /** Not every operator needs a value ('Is empty'). Several values are given as an array. */
  value?: string | number | string[];
};

/**
 * One rule as text: 'Material Number Contains 1020', 'Stage Is any of In Transit, On Stock',
 * 'Comment Is empty' (no value part when the value is missing, '' or an empty array).
 */
export function describeFilterRule(rule: FilterRule): string {
  // TODO 1: an array value is joined with ', ' (Array.isArray)
  // TODO 2: no value part (and no trailing space) when the value is missing, '' or []
  //         careful: the number 0 IS a value
  return `${rule.property} ${rule.operator} ${rule.value}`;
}

/** All rules as text, joined with ' AND '; 'No filter' for an empty list. */
export function describeFilter(rules: FilterRule[]): string {
  // TODO 3: loop over the rules, describe each one, join them with ' AND '
  return 'No filter';
}
