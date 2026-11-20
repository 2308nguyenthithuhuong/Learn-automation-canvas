/** A number as a string of at least two digits: pad2(7) === '07'. */
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * A date as year<sep>month<sep>day, month and day always two digits (UTC).
 * formatDate(new Date(Date.UTC(2026, 2, 7))) === '2026-03-07'
 */
export function formatDate(d: Date, sep = '-'): string {
  const year = d.getUTCFullYear();
  const month = pad2(d.getUTCMonth() + 1);
  const day = pad2(d.getUTCDate());
  return `${year}${sep}${month}${sep}${day}`;
}
