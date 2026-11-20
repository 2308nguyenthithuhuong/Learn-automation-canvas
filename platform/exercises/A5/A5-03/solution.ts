export type Operator = 'equals' | 'contains' | 'starts with';

export interface FilterRule {
  column: string;
  operator: Operator;
  value: string;
}

export type RuleChange = FilterRule[] | 'keep' | 'clear';

/** The rules after a change: 'keep' -> current, 'clear' -> [], a list -> that list. */
export function nextRules(current: FilterRule[], change: RuleChange): FilterRule[] {
  if (change === 'keep') return current;
  if (change === 'clear') return [];
  return change;
}

/** Does the cell value satisfy the rule? Case-sensitive. */
export function matches(rule: FilterRule, cell: string): boolean {
  switch (rule.operator) {
    case 'equals':
      return cell === rule.value;
    case 'contains':
      return cell.includes(rule.value);
    case 'starts with':
      return cell.startsWith(rule.value);
  }
}
