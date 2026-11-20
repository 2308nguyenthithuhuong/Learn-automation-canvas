import { expect, restoreQuietly, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addGridColumn, captureFeedRows, removeGridColumn, widget } from '@utils/grid';

test('read the customer of SO-10003 from the feed', async ({ page }) => {
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');

  const so10003 = () => feed.rows().find((r) => r.sales_order_number === 'SO-10003');
  await expect.poll(() => so10003() !== undefined, { message: 'SO-10003 never arrived in the feed', timeout: 15_000 }).toBe(true);
  console.log(`SO-10003 arrived with: ${Object.keys(so10003()!).sort().join(', ')}`);

  // The feed only carries the grid's columns: make Customer a column, and put the shared layout back after.
  await addGridColumn(page, grid, 'Customer');
  try {
    await expect
      .poll(() => so10003()?.customer, { message: 'the feed row of SO-10003 carries no customer', timeout: 15_000 })
      .toBeTruthy();
    console.log(`SO-10003 customer: ${so10003()?.customer}`);
  } finally {
    await restoreQuietly(() => removeGridColumn(page, grid, 'Customer'), 'the Customer column of the SO grid');
  }
});
