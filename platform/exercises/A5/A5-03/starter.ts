// TODO: only 'equals' | 'contains' | 'starts with' should be allowed
export type Operator = string;

export interface FilterRule {
  column: string;
  operator: Operator;
  value: string;
}

// TODO: a change is a new list of rules, OR 'keep' (keep the current rules), OR 'clear' (no rules)
export type RuleChange = FilterRule[];

/** The rules after a change: 'keep' -> current, 'clear' -> [], a list -> that list. */
export function nextRules(current: FilterRule[], change: RuleChange): FilterRule[] {
  // TODO: handle 'keep' and 'clear'
  return change;
}

/** Does the cell value satisfy the rule? Case-sensitive. */
export function matches(rule: FilterRule, cell: string): boolean {
  // TODO: a switch over rule.operator with all three operators
  return cell === rule.value;
}
