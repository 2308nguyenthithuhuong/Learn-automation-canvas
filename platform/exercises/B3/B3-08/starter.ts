import { expect, test } from '@fixtures';

const ROW_HEIGHT = 25;

test('double-click, right-click and hover on the dashboard', async ({ page }) => {
  await page.goto('/');
  const widget = (title: string) => page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: new RegExp(`^\\s*${title}\\s*$`) }),
  });
  // Rows are pixels: pass { position: { x, y } } (relative to the canvas) to reach a row.
  const row = (index: number) => ({ position: { x: 40, y: index * ROW_HEIGHT + ROW_HEIGHT / 2 } });

  // TODO 1: double-click row 1 (SO-10002) of the "Sales Orders" grid canvas,
  //         then expect #row-detail to read "Opened SO-10002"

  // TODO 2: right-click row 0 (PO-20001) of the "Purchase Orders" grid canvas, then click "Show Actions"

  // TODO 3: hover the funnel of "Sales Orders Archive", then expect the tooltip text
  //         "Advanced filter for Sales Orders Archive"
});
