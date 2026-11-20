export interface SalesOrderSpec {
  material: string;
  quantity: number;
  country: string;
  requestedDate: string;
}

export const DEFAULT_SPEC: SalesOrderSpec = {
  material: 'MAT-100',
  quantity: 1,
  country: 'NL',
  requestedDate: '2030-01-15',
};

/** A full spec: the defaults, overridden by whatever the caller passes. */
export function salesOrderSpec(spec: Partial<SalesOrderSpec> = {}): SalesOrderSpec {
  return { ...DEFAULT_SPEC, ...spec };
}

/** Label -> value of the details panel, trimmed. */
export async function rowDetailValues(readPairs: () => Promise<[string, string][]>): Promise<Record<string, string>> {
  const pairs = await readPairs();
  return Object.fromEntries(pairs.map(([label, value]) => [label.trim(), value.trim()]));
}

/** How many times each status occurs, e.g. { Open: 2, Closed: 1 }. */
export function countByStatus(statuses: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const status of statuses) counts[status] = (counts[status] ?? 0) + 1;
  return counts;
}
