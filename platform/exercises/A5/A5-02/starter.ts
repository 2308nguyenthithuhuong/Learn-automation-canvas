/** One rule of a grid filter, e.g. Status equals "Open". */
export interface FilterRule {
  column: string;
  // TODO: operator (string), value (string), and an optional negate (boolean)
}

// TODO: export type Column = { name: string; visible?: boolean };

/** 'Status equals "Open"', or 'Status not equals "Open"' when negate is true. */
export function describeRule(rule: FilterRule): string {
  // TODO: use rule.operator, rule.value and rule.negate
  return rule.column;
}

/** Names of the visible columns. A column without `visible` is visible. */
export function visibleColumns(columns: { name: string }[]): string[] {
  // TODO: take a Column[]; leave out only the columns with visible: false
  return columns.map((column) => column.name);
}
