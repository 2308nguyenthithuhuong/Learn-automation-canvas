export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

/** The alerts of one severity, in order. */
export function bySeverity(alerts: Alert[], severity: Severity): Alert[] {
  return alerts.filter((a) => a.severity === severity);
}

/** The first alert with this code, or undefined. */
export function findAlert(alerts: Alert[], code: string): Alert | undefined {
  return alerts.find((a) => a.code === code);
}

/** The alerts whose code is one of `codes`, in the order of `alerts`. */
export function onlyCodes(alerts: Alert[], codes: string[]): Alert[] {
  return alerts.filter((a) => codes.includes(a.code));
}
