import type { Page } from '@playwright/test';
import { expect, test } from '@fixtures';

const RS = '\x1e';

type FeedRow = Record<string, unknown>;

/**
 * Listen to the page's feed from now on. `rows` holds one entry per documentId with its latest
 * attribute values; `reset()` forgets everything captured so far. Call it BEFORE page.goto.
 */
function captureFeedRows(page: Page): { rows: Map<string, FeedRow>; reset: () => void } {
  const rows = new Map<string, FeedRow>();
  page.on('websocket', (socket) => {
    socket.on('framereceived', (frame) => {
      for (const part of String(frame.payload).split(RS)) {
        if (!part.trim()) continue;
        let message;
        try {
          message = JSON.parse(part);
        } catch {
          continue; // not JSON: nothing to capture
        }
        if (message.type !== 1 || message.target !== 'Rows') continue;
        const id: string = message.item.documentId;
        const attributes = (message.item.document?.Attributes ?? {}) as Record<string, { Value: unknown }>;
        const values: FeedRow = {};
        for (const [name, attribute] of Object.entries(attributes)) values[name] = attribute.Value;
        rows.set(id, { ...rows.get(id), ...values });
      }
    });
  });
  return { rows, reset: () => rows.clear() };
}

/** The rows the page shows: document id plus the three visible cells. */
async function shownRows(page: Page): Promise<{ id: string; order: string; stage: string; plant: string }[]> {
  return page.locator('.feed-table tbody tr').evaluateAll((trs) =>
    trs.map((tr) => ({
      id: tr.getAttribute('data-document-id') ?? '',
      order: tr.children[0]?.textContent ?? '',
      stage: tr.children[1]?.textContent ?? '',
      plant: tr.children[2]?.textContent ?? '',
    })),
  );
}

/** Every captured row equals what the page shows, and nothing else was captured. */
async function expectFeedMatchesPage(page: Page, rows: Map<string, FeedRow>): Promise<void> {
  await expect(async () => {
    const shown = await shownRows(page);
    expect(shown.length).toBeGreaterThan(0);
    expect(rows.size).toBe(shown.length);
    for (const row of shown) expect(rows.get(row.id)).toEqual({ order: row.order, stage: row.stage, plant: row.plant });
  }).toPass({ timeout: 15_000 });
}

test('capture feed rows by document id, latest wins', async ({ page }) => {
  const feed = captureFeedRows(page);

  await test.step('first load, then one row is pushed again with a new value', async () => {
    await page.goto('/');
    await expect(page.locator('.feed-table tr.is-updated')).toBeVisible({ timeout: 15_000 });
    await expectFeedMatchesPage(page, feed.rows);
  });

  await test.step('reset, switch the stage to Delivered, capture the new load', async () => {
    feed.reset();
    expect(feed.rows.size).toBe(0);
    await page.getByLabel('Stage').selectOption('Delivered');
    await expect(page.locator('.feed-table tr.is-updated')).toBeVisible({ timeout: 15_000 });
    await expectFeedMatchesPage(page, feed.rows);
    for (const row of feed.rows.values()) expect(row.stage).toBe('Delivered');
  });
});
