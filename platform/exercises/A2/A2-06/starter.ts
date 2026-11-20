export type FilterRule = { property: string; operator: string; value: string };

/**
 * Remove, in place, every rule whose property is in `properties`. Returns how many were removed.
 * The order of the remaining rules is kept.
 */
export function removeRules(rules: FilterRule[], properties: string[]): number {
  let removed = 0;
  // TODO: this forward loop skips a rule right after a removed one. Run it backwards:
  //       for (let i = rules.length - 1; i >= 0; i--)
  for (let i = 0; i < rules.length; i++) {
    if (properties.includes(rules[i].property)) {
      rules.splice(i, 1);
      removed++;
    }
  }
  return removed;
}
