export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

/** True when every code in `codes` has at least one alert. */
export function hasAll(alerts: Alert[], codes: string[]): boolean {
  // TODO 1: codes.every((code) => alerts.some((a) => ...))
  return alerts.some((a) => a.code === codes[0]);
}

/** True when at least one code in `codes` has an alert. */
export function hasAny(alerts: Alert[], codes: string[]): boolean {
  // TODO 2: codes.some(...)
  return true;
}

/** True when no alert is High. */
export function noHigh(alerts: Alert[]): boolean {
  // TODO 3: alerts.every(...)
  return true;
}
