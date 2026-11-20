export type FilterRule = { property: string; operator: string; value: string };

export const rule: FilterRule = { property: 'Order Number', operator: 'Contains', value: '4500' };

/** The value of the property called `key`, e.g. fieldOf(rule, 'operator') === 'Contains'. */
export function fieldOf(rule: FilterRule, key: keyof FilterRule): string {
  return rule[key];
}

/** Change the rule's value in place and return the same rule. */
export function setValue(rule: FilterRule, value: string): FilterRule {
  rule.value = value;
  return rule;
}
