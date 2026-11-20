import { expect, test } from '@fixtures';

test('count the widgets and use the first and the last one', async ({ page }) => {
  await page.goto('/');
  const widgets = page.locator('app-widget-container');
  await expect(widgets).toHaveCount(3);

  const total = await widgets.count();
  console.log(`widgets: ${total}`);

  const first = widgets.first();
  await expect(first.locator('.widget-header__title')).toHaveText('Sales Orders');
  await first.locator('.widget__filter-button').click();

  const last = widgets.nth(total - 1);
  await expect(last.locator('.widget-header__title')).toHaveText('Purchase Orders');
  await last.locator('.widget__filter-button').click();
});
