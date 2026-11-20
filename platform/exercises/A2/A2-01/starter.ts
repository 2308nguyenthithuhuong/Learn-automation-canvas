/** A number as a string of at least two digits: pad2(7) === '07'. */
export function pad2(n: number): string {
  // TODO 1: return the number with a leading '0' when it has one digit (String(n).padStart(2, '0'))
  return String(n);
}

/**
 * A date as year<sep>month<sep>day, month and day always two digits (UTC).
 * formatDate(new Date(Date.UTC(2026, 2, 7))) === '2026-03-07'
 */
export function formatDate(d: Date, sep?: string): string {
  // TODO 2: give `sep` the default value '-' (write `sep = '-'` instead of `sep?: string`)
  // TODO 3: the month is counted from 0 — add 1; use pad2(...) for the month and the day
  return `${d.getUTCFullYear()}${sep}${d.getUTCMonth()}${sep}${d.getUTCDate()}`;
}
