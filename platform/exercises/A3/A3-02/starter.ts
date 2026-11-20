export type Severity = 'High' | 'Medium' | 'Low';
export type Alert = { code: string; severity: Severity; message: string };

/** The alerts of one severity, in order. */
export function bySeverity(alerts: Alert[], severity: Severity): Alert[] {
  // TODO 1: alerts.filter((a) => ...)
  return alerts;
}

/** The first alert with this code, or undefined. */
export function findAlert(alerts: Alert[], code: string): Alert | undefined {
  // TODO 2: alerts.find(...)
  return alerts[0];
}

/** The alerts whose code is one of `codes`, in the order of `alerts`. */
export function onlyCodes(alerts: Alert[], codes: string[]): Alert[] {
  // TODO 3: filter with codes.includes(a.code)
  return [];
}
