import { attachStepShot, automatedOn, expect, significant, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { canvasRowCount, captureFeedRows, openGridRow, rowDetailValue, widget } from '@utils/grid';

automatedOn('practice-test');

/** Pixel count, read until two reads agree on a non-zero value (the canvas paints late). */
async function settledRowCount(scope: Locator, quietMs = 400, timeout = 15_000): Promise<number> {
  const deadline = Date.now() + timeout;
  let previous = await canvasRowCount(scope);
  while (Date.now() < deadline) {
    await scope.page().waitForTimeout(quietMs);
    const current = await canvasRowCount(scope);
    if (current === previous && current > 0) return current;
    previous = current;
  }
  throw new Error(`the canvas row count never settled (last read: ${previous})`);
}

// Which source to trust first:
// - a value of ONE row → the details panel: real DOM, exactly what the user sees, every field.
// - many rows / how many rows → the feed or the pagination bar: no row has to be opened, but the
//   feed only carries the grid's columns and the bar is empty while rows are in flight.
// - canvas pixels → last resort only: they count visible rows (≤ 8), read no text, and break
//   as soon as the drawing changes. Here they only confirm what the other two say.
test('one grid, three ways to read it', async ({ page, problems }) => {
  const grid = widget(page, 'SO');
  const feed = captureFeedRows(page); // before the app opens its feed
  await openAuthenticatedApp(page);

  await test.step('Step 1: count the rows three ways', async () => {
    const bar = grid.locator('.pagination__info');
    await expect(bar, 'the pagination bar never showed a total').toContainText(/out of \d+/, { timeout: 15_000 });
    const pagination = Number(/out of (\d+)/.exec(await bar.innerText())?.[1]);
    await expect.poll(() => feed.rows().length, { message: 'the feed never delivered every row', timeout: 15_000 }).toBe(pagination);
    const pixels = await settledRowCount(grid);
    const fed = feed.rows().length;
    console.log(`rows: pagination=${pagination} feed=${fed} pixels=${pixels}`);
    expect([pagination, fed, pixels], 'the three ways disagree on the row count').toEqual([6, 6, 6]);
    await attachStepShot(page, 1, 'six rows painted');
  });

  await test.step('Step 2: read the quantity of SO-10003 two ways', async () => {
    await openGridRow(page, grid, 2);
    await expect(page.locator('.details-panel .details-panel__header > span')).toHaveText('SO-10003');
    const fromPanel = await rowDetailValue(page, 'Quantity');
    const fromFeed = feed.rows().find((r) => r.sales_order_number === 'SO-10003')?.quantity;
    console.log(`SO-10003 quantity: panel=${fromPanel} feed=${fromFeed}`);
    expect(fromFeed, 'the panel and the feed disagree on the quantity of SO-10003').toBe(fromPanel);
    await attachStepShot(page, 2, 'SO-10003 opened');
  });

  expect(significant(problems.consoleErrors), 'console errors').toEqual([]);
  expect(significant(problems.pageErrors), 'uncaught page errors').toEqual([]);
  expect(significant(problems.failedResponses), 'failed HTTP responses').toEqual([]);
});
