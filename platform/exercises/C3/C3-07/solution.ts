import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { captureFeedRows } from '@utils/grid';

test('read the stage and quantity of SO-10003 from the feed', async ({ page }) => {
  // Attach BEFORE the app opens its feed: a socket opened earlier is never seen.
  const feed = captureFeedRows(page);
  await openAuthenticatedApp(page);

  await expect
    .poll(() => feed.rows().some((r) => r.sales_order_number === 'SO-10003'), { message: 'SO-10003 never arrived in the captured feed', timeout: 15_000 })
    .toBe(true);
  const row = feed.rows().find((r) => r.sales_order_number === 'SO-10003')!;

  console.log(`SO-10003 active_stage: ${row.active_stage}, quantity: ${row.quantity}`);
  console.log(`attributes: ${Object.keys(row).sort().join(', ')}`);
  expect(row.active_stage, 'SO-10003 stage in the feed').toBe('In Production');
});
