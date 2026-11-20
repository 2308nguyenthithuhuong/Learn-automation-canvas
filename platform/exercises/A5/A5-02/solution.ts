/** One rule of a grid filter, e.g. Status equals "Open". */
export interface FilterRule {
  column: string;
  operator: string;
  value: string;
  negate?: boolean;
}

export type Column = { name: string; visible?: boolean };

/** 'Status equals "Open"', or 'Status not equals "Open"' when negate is true. */
export function describeRule(rule: FilterRule): string {
  const operator = rule.negate ? `not ${rule.operator}` : rule.operator;
  return `${rule.column} ${operator} "${rule.value}"`;
}

/** Names of the visible columns. A column without `visible` is visible. */
export function visibleColumns(columns: Column[]): string[] {
  return columns.filter((column) => column.visible !== false).map((column) => column.name);
}
