import { expect, test } from '@fixtures';

test('double-click, right-click and hover on the dashboard', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('tr.row');

  // TODO 1: double-click the row SO-10002, then expect #row-detail to read "Opened SO-10002"

  // TODO 2: right-click the row PO-20001, then click the "Show Actions" link

  // TODO 3: hover the funnel of "Sales Orders Archive", then expect the tooltip text
  //         "Advanced filter for Sales Orders Archive"
});
