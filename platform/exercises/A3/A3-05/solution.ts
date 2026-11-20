export type SeedSpec = { quantity: number; plant: string; stage: string; prioritized: boolean };
export type FilterRule = { property: string; operator: string; value: string };
export type Alert = { code: string; severity: 'High' | 'Medium' | 'Low'; message: string };

export const DEFAULTS: SeedSpec = { quantity: 10, plant: 'P100', stage: 'Created', prioritized: false };

/** DEFAULTS overridden by what `spec` gives. DEFAULTS itself is never changed. */
export function withDefaults(spec: Partial<SeedSpec>): SeedSpec {
  return { ...DEFAULTS, ...spec };
}

/** A new list with `rule` at the end; `list` is not changed. */
export function appendRule(list: FilterRule[], rule: FilterRule): FilterRule[] {
  return [...list, rule];
}

/**
 * True when every given code has an alert: hasCodes(alerts, 'LATE', 'DUE-SOON').
 * `...codes` gathers all the codes after `alerts` into one array.
 */
export function hasCodes(alerts: Alert[], ...codes: string[]): boolean {
  return codes.every((code) => alerts.some((a) => a.code === code));
}
