import { expect, test } from '@fixtures';

test('find dashboard parts with CSS selectors', async ({ page }) => {
  await page.goto('/');

  const widgets = page.locator('app-widget-container');
  await expect(widgets).toHaveCount(3);

  const paginationLines = page.locator('.pagination__info');
  await expect(paginationLines).toHaveCount(3);

  await page.locator('#Action_export').click();
});
