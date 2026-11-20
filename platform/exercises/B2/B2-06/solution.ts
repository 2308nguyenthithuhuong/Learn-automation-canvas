import { expect, test } from '@fixtures';

test('keep only the "Sales Orders" title', async ({ page }) => {
  await page.goto('/');
  const titles = page.locator('.widget-header__title');

  await expect(titles.filter({ hasText: 'Sales Orders' })).toHaveCount(2);

  const salesOrders = titles.filter({ hasText: /^\s*Sales Orders\s*$/ });
  await expect(salesOrders).toHaveCount(1);

  console.log(`title: ${await salesOrders.textContent()}`);
});
