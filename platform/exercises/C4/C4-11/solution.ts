import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { waitForGridBody } from '@utils/loading';
import type { Locator, Page } from '@playwright/test';
import { addGridColumn, captureFeedRows, gridColumnNames, openDashboardGrid, removeGridColumn, type FeedRow } from '@utils/grid';

automatedOn('practice-test');

/**
 * Run `body` while the grid shows `columns` too, and ALWAYS take them out again — also when `body`
 * throws. Columns are added in order and removed in reverse order.
 */
async function withColumns<T>(page: Page, grid: Locator, columns: string[], body: () => Promise<T>): Promise<T> {
  const added: string[] = [];
  try {
    for (const column of columns) {
      await addGridColumn(page, grid, column);
      added.push(column);
    }
    return await body();
  } finally {
    for (const column of [...added].reverse()) {
      await restoreQuietly(async () => {
        await removeGridColumn(page, grid, column);
        // Apply reloads the grid; the next Column options must open on the NEW layout, not a stale one.
        await waitForGridBody(grid);
      }, `the ${column} column`);
    }
  }
}

test('read Customer and Is Prioritized of SO-10004 from the feed', async ({ page, problems }) => {
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  const row = await withColumns(page, grid, ['Customer', 'Is Prioritized'], async () => {
    // Applying a layout re-opens the grid's feed: the rows arrive again, now with the new attributes.
    let found: FeedRow | undefined;
    await expect
      .poll(() => {
        found = feed.rows().find((r) => r.sales_order_number === 'SO-10004' && 'is_prioritized' in r && 'customer' in r);
        return !!found;
      }, { message: 'the feed never sent SO-10004 with the added columns', timeout: 15_000 })
      .toBe(true);
    return found!;
  });

  console.log(`SO-10004: customer=${row.customer}, prioritized=${row.is_prioritized}`);
  expect(row.customer).toBe('Tailspin');
  expect(row.is_prioritized).toBe('Yes');

  await waitForGridBody(grid);
  const after = await gridColumnNames(grid);
  expect(after, 'withColumns should have taken its columns out again').not.toContain('Customer');
  expect(after).not.toContain('Is Prioritized');

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
