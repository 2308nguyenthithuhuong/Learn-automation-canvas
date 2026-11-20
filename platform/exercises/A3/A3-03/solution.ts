export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

const hasCode = (alerts: Alert[], code: string): boolean => alerts.some((a) => a.code === code);

/** True when every code in `codes` has at least one alert. */
export function hasAll(alerts: Alert[], codes: string[]): boolean {
  return codes.every((code) => hasCode(alerts, code));
}

/** True when at least one code in `codes` has an alert. */
export function hasAny(alerts: Alert[], codes: string[]): boolean {
  return codes.some((code) => hasCode(alerts, code));
}

/** True when no alert is High. */
export function noHigh(alerts: Alert[]): boolean {
  return alerts.every((a) => a.severity !== 'High');
}
