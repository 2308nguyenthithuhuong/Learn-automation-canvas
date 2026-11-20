import { expect, test } from '@fixtures';

test('open the funnel of the Sales Orders widget', async ({ page }) => {
  await page.goto('/');

  const salesOrders = page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: /^\s*Sales Orders\s*$/ }),
  });

  await expect(salesOrders).toHaveCount(1);

  await salesOrders.locator('.widget__filter-button').click();
});
