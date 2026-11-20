export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

/** A predicate: true when the alerts contain every one of `codes`. */
export function has(...codes: string[]): (alerts: Alert[]) => boolean {
  return (alerts) => codes.every((code) => alerts.some((a) => a.code === code));
}

const RANK: Record<Severity, number> = { Low: 1, Medium: 2, High: 3 };

/** A predicate for one alert: true when its severity is `min` or higher. */
export function atLeast(min: Severity): (alert: Alert) => boolean {
  return (alert) => RANK[alert.severity] >= RANK[min];
}

/** A generator of the run's order numbers: RUN7Q1SOTST, RUN7Q2SOTST, ... */
export function makeOrderNumbers(run: string): () => string {
  let count = 0;
  return () => {
    count++;
    return `${run}${count}SOTST`;
  };
}
