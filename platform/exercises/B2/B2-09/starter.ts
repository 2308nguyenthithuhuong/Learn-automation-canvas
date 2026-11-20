import { expect, test } from '@fixtures';

test('count the widgets and use the first and the last one', async ({ page }) => {
  await page.goto('/');
  const widgets = page.locator('app-widget-container');
  await expect(widgets).toHaveCount(3);

  // TODO 1: read the number of widgets with count() and print "widgets: <n>"
  const total = 0;

  // TODO 2: the first widget: expect its title "Sales Orders", then click its funnel

  // TODO 3: the last widget via nth(total - 1): expect its title "Purchase Orders", then click its funnel
});
