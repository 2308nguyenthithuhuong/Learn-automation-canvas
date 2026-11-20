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
export function salesOrderSpec(spec: SalesOrderSpec): SalesOrderSpec {
  // TODO: take a Partial<SalesOrderSpec> (default {}) and fill in DEFAULT_SPEC with a spread
  return spec;
}

/** Label -> value of the details panel, trimmed. */
export async function rowDetailValues(readPairs: () => Promise<[string, string][]>): Promise<[string, string][]> {
  // TODO: return Promise<Record<string, string>>, built with Object.fromEntries
  return await readPairs();
}

/** How many times each status occurs, e.g. { Open: 2, Closed: 1 }. */
export function countByStatus(statuses: string[]): { total: number } {
  // TODO: return Record<string, number>
  return { total: statuses.length };
}
