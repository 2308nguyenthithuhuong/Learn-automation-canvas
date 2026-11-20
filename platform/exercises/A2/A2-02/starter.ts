// TODO 1: rewrite pad2 as an arrow function: export const pad2 = (n: number): string => ...
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

// TODO 2: rewrite formatDate as an arrow function, keep `sep = '-'`
export function formatDate(d: Date, sep = '-'): string {
  return `${d.getUTCFullYear()}${sep}${pad2(d.getUTCMonth() + 1)}${sep}${pad2(d.getUTCDate())}`;
}

const DAY_MS = 86_400_000;

/** A new date `days` days after `d` (before it when `days` is negative). `d` is not changed. */
export const shiftDays = (d: Date, days: number): Date => {
  // TODO 3: return new Date(d.getTime() + days * DAY_MS)
  return d;
};
