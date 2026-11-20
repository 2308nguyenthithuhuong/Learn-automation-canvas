export type Pair = [string, string];
export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

const RANK: Record<Severity, number> = { High: 3, Medium: 2, Low: 1 };

/**
 * Details-panel pairs → { label: value }.
 * Labels: trim, one space for each whitespace run, no trailing ':'. Values: trim.
 * Pairs with an empty label are dropped; a later label wins.
 */
export function toRecord(pairs: Pair[]): Record<string, string> {
  // TODO 1: clean each pair with map, drop empty labels with filter, then Object.fromEntries
  return {};
}

/** A predicate: true when the alerts contain every one of `codes`. */
export function has(...codes: string[]): (alerts: Alert[]) => boolean {
  // TODO 2: return (alerts) => ...
  return () => false;
}

/**
 * 'LATE (High), PEND-CONF (Medium), DUE-SOON (Low)': one entry per code with its highest severity,
 * High first, then by code A→Z. 'No alerts' when there is none. `alerts` is not changed.
 */
export function describeAlerts(alerts: Alert[]): string {
  // TODO 3: keep the highest severity per code (a Map is handy), sort a copy, format, join with ', '
  return alerts.map((a) => `${a.code} (${a.severity})`).join(', ');
}
