import { expect, test } from '@fixtures';

test('keep only the "Sales Orders" title', async ({ page }) => {
  await page.goto('/');
  const titles = page.locator('.widget-header__title');

  // The trap: a loose match hits two titles.
  await expect(titles.filter({ hasText: 'Sales Orders' })).toHaveCount(2);

  // TODO 1: filter with an anchored regex so only "Sales Orders" is left
  const salesOrders = titles.filter({ hasText: 'Sales Orders' });
  await expect(salesOrders).toHaveCount(1);

  // TODO 2: print the title as "title: <text>"
});
