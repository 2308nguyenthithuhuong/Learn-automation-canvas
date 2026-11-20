import { expect, test } from '@fixtures';

test('open the funnel of the Sales Orders widget', async ({ page }) => {
  await page.goto('/');

  // TODO 1: the app-widget-container that HAS a .widget-header__title reading exactly "Sales Orders"
  const salesOrders = page.locator('app-widget-container');

  // TODO 2: expect exactly one widget

  // TODO 3: click the .widget__filter-button inside that widget
});
