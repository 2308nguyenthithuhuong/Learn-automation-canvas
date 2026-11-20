export const pad2 = (n: number): string => String(n).padStart(2, '0');

export const formatDate = (d: Date, sep = '-'): string =>
  `${d.getUTCFullYear()}${sep}${pad2(d.getUTCMonth() + 1)}${sep}${pad2(d.getUTCDate())}`;

const DAY_MS = 86_400_000;

/** A new date `days` days after `d` (before it when `days` is negative). `d` is not changed. */
export const shiftDays = (d: Date, days: number): Date => new Date(d.getTime() + days * DAY_MS);
