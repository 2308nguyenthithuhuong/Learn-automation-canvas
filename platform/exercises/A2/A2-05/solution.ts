export type FilterRule = { property: string; operator: string; value: string };

/** The first rule whose operator is exactly 'Is not', or undefined. */
export function firstExclusion(rules: FilterRule[]): FilterRule | undefined {
  let found: FilterRule | undefined;
  for (const rule of rules) {
    if (rule.operator === 'Is not') {
      found = rule;
      break;
    }
  }
  return found;
}

/** The values of the rules, in order, skipping empty values. */
export function valuesOf(rules: FilterRule[]): string[] {
  const values: string[] = [];
  for (const rule of rules) {
    if (rule.value === '') continue;
    values.push(rule.value);
  }
  return values;
}
