import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { captureFeedRows, widget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

test('read the stage and quantity of SO-10003 from the feed', async ({ page }) => {
  await openAuthenticatedApp(page);
  await waitForGridBody(widget(page, 'SO'));
  // TODO 1: is this the right moment to start listening to the feed?
  const feed = captureFeedRows(page);

  await expect
    .poll(() => feed.rows().some((r) => r.sales_order_number === 'SO-10003'), { message: 'SO-10003 never arrived in the captured feed', timeout: 10_000 })
    .toBe(true);
  const row = feed.rows().find((r) => r.sales_order_number === 'SO-10003')!;

  // TODO 2: log `SO-10003 active_stage: <stage>, quantity: <quantity>`
  // TODO 3: log `attributes: <the row's attribute names, sorted, joined by ", ">`
  void row;
});
