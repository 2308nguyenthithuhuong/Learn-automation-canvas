export type Pair = [string, string];
export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

const RANK: Record<Severity, number> = { High: 3, Medium: 2, Low: 1 };

const cleanLabel = (label: string): string => label.trim().replace(/\s+/g, ' ').replace(/\s*:$/, '');

/**
 * Details-panel pairs → { label: value }.
 * Labels: trim, one space for each whitespace run, no trailing ':'. Values: trim.
 * Pairs with an empty label are dropped; a later label wins.
 */
export function toRecord(pairs: Pair[]): Record<string, string> {
  const cleaned = pairs
    .map(([label, value]): Pair => [cleanLabel(label), value.trim()])
    .filter(([label]) => label !== '');
  return Object.fromEntries(cleaned);
}

/** A predicate: true when the alerts contain every one of `codes`. */
export function has(...codes: string[]): (alerts: Alert[]) => boolean {
  return (alerts) => codes.every((code) => alerts.some((a) => a.code === code));
}

/**
 * 'LATE (High), PEND-CONF (Medium), DUE-SOON (Low)': one entry per code with its highest severity,
 * High first, then by code A→Z. 'No alerts' when there is none. `alerts` is not changed.
 */
export function describeAlerts(alerts: Alert[]): string {
  const highest = new Map<string, Severity>();
  for (const { code, severity } of alerts) {
    const current = highest.get(code);
    if (current === undefined || RANK[severity] > RANK[current]) highest.set(code, severity);
  }
  if (highest.size === 0) return 'No alerts';
  return [...highest.entries()]
    .sort(([codeA, a], [codeB, b]) => RANK[b] - RANK[a] || codeA.localeCompare(codeB))
    .map(([code, severity]) => `${code} (${severity})`)
    .join(', ');
}
