export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

/** A predicate: true when the alerts contain every one of `codes`. */
export function has(...codes: string[]): (alerts: Alert[]) => boolean {
  // TODO 1: return (alerts) => codes.every(...)
  return (alerts) => alerts.length > 0;
}

const RANK: Record<Severity, number> = { Low: 1, Medium: 2, High: 3 };

/** A predicate for one alert: true when its severity is `min` or higher. */
export function atLeast(min: Severity): (alert: Alert) => boolean {
  // TODO 2: compare RANK[alert.severity] with RANK[min]
  return (alert) => alert.severity === min;
}

// TODO 3: this counter is shared by every run — move it inside makeOrderNumbers
let count = 0;

/** A generator of the run's order numbers: RUN7Q1SOTST, RUN7Q2SOTST, ... */
export function makeOrderNumbers(run: string): () => string {
  return () => {
    count++;
    return `${run}${count}SOTST`;
  };
}
