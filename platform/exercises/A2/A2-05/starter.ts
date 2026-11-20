export type FilterRule = { property: string; operator: string; value: string };

/** The first rule whose operator is exactly 'Is not', or undefined. */
export function firstExclusion(rules: FilterRule[]): FilterRule | undefined {
  let found: FilterRule | undefined;
  for (const rule of rules) {
    // TODO 1: keep only an 'Is not' rule, and stop at the first one with break
    found = rule;
  }
  return found;
}

/** The values of the rules, in order, skipping empty values. */
export function valuesOf(rules: FilterRule[]): string[] {
  const values: string[] = [];
  // TODO 2: loop over the rules with for...of; `continue` when the value is ''; otherwise push it
  return values;
}
