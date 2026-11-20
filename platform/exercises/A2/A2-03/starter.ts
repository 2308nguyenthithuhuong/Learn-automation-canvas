export type FilterRule = { property: string; operator: string; value: string };

// TODO 1: build the rule with an object literal: property 'Order Number', operator 'Contains', value '4500'
export const rule: FilterRule = { property: '', operator: '', value: '' };

/** The value of the property called `key`, e.g. fieldOf(rule, 'operator') === 'Contains'. */
export function fieldOf(rule: FilterRule, key: keyof FilterRule): string {
  // TODO 2: read the property by name with square brackets: rule[key]
  return rule.property;
}

/** Change the rule's value in place and return the same rule. */
export function setValue(rule: FilterRule, value: string): FilterRule {
  // TODO 3: assign the new value with a dot: rule.value = ...
  return rule;
}
