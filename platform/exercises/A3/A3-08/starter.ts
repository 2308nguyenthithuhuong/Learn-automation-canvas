export type FeedRow = { documentId: string; version: number; stage: string };

/** documentId → the row with the highest version (on a tie, the later row wins). */
export function latestByDocument(rows: FeedRow[]): Map<string, FeedRow> {
  const latest = new Map<string, FeedRow>();
  for (const row of rows) {
    // TODO 1: only overwrite when there is no row yet, or the stored one has a version <= row.version
    //         (read the stored one with latest.get(row.documentId))
    latest.set(row.documentId, row);
  }
  return latest;
}

/** The winning rows, in the order their document first appeared in the feed. */
export function latestRows(rows: FeedRow[]): FeedRow[] {
  // TODO 2: [...latestByDocument(rows).values()]
  return rows;
}

/** The different stages, in order of first appearance. */
export function distinctStages(rows: FeedRow[]): string[] {
  // TODO 3: [...new Set(rows.map((r) => r.stage))]
  return rows.map((r) => r.stage);
}
