import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { waitForGridBody } from '@utils/loading';
import type { Locator, Page } from '@playwright/test';
import { addGridColumn, captureFeedRows, gridColumnNames, openDashboardGrid, type FeedRow } from '@utils/grid';

automatedOn('practice-test');

/**
 * Run `body` while the grid shows `columns` too, and ALWAYS take them out again — also when `body`
 * throws. Columns are added in order and removed in reverse order.
 */
async function withColumns<T>(page: Page, grid: Locator, columns: string[], body: () => Promise<T>): Promise<T> {
  for (const column of columns) await addGridColumn(page, grid, column);
  // TODO: run body inside try, and in finally remove every column that was ADDED (reverse order),
  //       each removal wrapped in restoreQuietly. Import removeGridColumn and restoreQuietly.
  return body();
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
