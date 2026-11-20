import { expect, test } from '@playwright/test';
import { distinctStages, latestByDocument, latestRows, type FeedRow } from '@work';

const feed: FeedRow[] = [
  { documentId: 'PO-9', version: 3, stage: 'On Stock' },
  { documentId: 'SO-4', version: 1, stage: 'Created' },
  { documentId: 'PO-9', version: 2, stage: 'In Transit' },
  { documentId: 'SO-4', version: 2, stage: 'Confirmed' },
  { documentId: 'SO-4', version: 2, stage: 'Shipped' },
  { documentId: 'ST-1', version: 5, stage: 'In Transit' },
];

test('out-of-order and tied versions', () => {
  const latest = latestByDocument(feed);
  expect(latest.size).toBe(3);
  expect(latest.get('PO-9')).toBe(feed[0]);
  expect(latest.get('SO-4')).toBe(feed[4]);
  expect(latest.get('ST-1')?.version).toBe(5);
});

test('latestRows order and distinct stages', () => {
  expect(latestRows(feed).map((r) => r.documentId)).toEqual(['PO-9', 'SO-4', 'ST-1']);
  expect(distinctStages(feed)).toEqual(['On Stock', 'Created', 'In Transit', 'Confirmed', 'Shipped']);
});

test('an empty feed', () => {
  expect(latestByDocument([]).size).toBe(0);
  expect(latestRows([])).toEqual([]);
  expect(distinctStages([])).toEqual([]);
});
