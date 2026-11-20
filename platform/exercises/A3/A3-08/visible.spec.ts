import { expect, test } from '@playwright/test';
import { distinctStages, latestByDocument, latestRows, type FeedRow } from '@work';

const feed: FeedRow[] = [
  { documentId: 'DOC-1', version: 1, stage: 'Created' },
  { documentId: 'DOC-2', version: 1, stage: 'Created' },
  { documentId: 'DOC-1', version: 2, stage: 'In Transit' },
];

test('latestByDocument keeps the newest version', () => {
  const latest = latestByDocument(feed);
  expect(latest.size).toBe(2);
  expect(latest.get('DOC-1')?.stage).toBe('In Transit');
});

test('latestRows in first-seen order', () => {
  expect(latestRows(feed).map((r) => `${r.documentId}:${r.stage}`)).toEqual(['DOC-1:In Transit', 'DOC-2:Created']);
});

test('distinctStages', () => {
  expect(distinctStages(feed)).toEqual(['Created', 'In Transit']);
});
