export type FeedRow = { documentId: string; version: number; stage: string };

/** documentId → the row with the highest version (on a tie, the later row wins). */
export function latestByDocument(rows: FeedRow[]): Map<string, FeedRow> {
  const latest = new Map<string, FeedRow>();
  for (const row of rows) {
    const current = latest.get(row.documentId);
    if (current === undefined || current.version <= row.version) latest.set(row.documentId, row);
  }
  return latest;
}

/** The winning rows, in the order their document first appeared in the feed. */
export function latestRows(rows: FeedRow[]): FeedRow[] {
  return [...latestByDocument(rows).values()];
}

/** The different stages, in order of first appearance. */
export function distinctStages(rows: FeedRow[]): string[] {
  return [...new Set(rows.map((r) => r.stage))];
}
