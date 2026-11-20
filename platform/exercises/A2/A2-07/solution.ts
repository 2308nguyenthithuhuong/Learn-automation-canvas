export type FilterRule = {
  property: string;
  operator: string;
  /** Not every operator needs a value ('Is empty'). Several values are given as an array. */
  value?: string | number | string[];
};

/** The value part of a rule, or '' when there is none. */
function valueText(value: FilterRule['value']): string {
  if (value === undefined) return '';
  if (Array.isArray(value)) return value.join(', ');
  return `${value}`;
}

/**
 * One rule as text: 'Material Number Contains 1020', 'Stage Is any of In Transit, On Stock',
 * 'Comment Is empty' (no value part when the value is missing, '' or an empty array).
 */
export function describeFilterRule(rule: FilterRule): string {
  const value = valueText(rule.value);
  const head = `${rule.property} ${rule.operator}`;
  return value === '' ? head : `${head} ${value}`;
}

/** All rules as text, joined with ' AND '; 'No filter' for an empty list. */
export function describeFilter(rules: FilterRule[]): string {
  if (rules.length === 0) return 'No filter';
  const parts: string[] = [];
  for (const rule of rules) {
    parts.push(describeFilterRule(rule));
  }
  return parts.join(' AND ');
}
