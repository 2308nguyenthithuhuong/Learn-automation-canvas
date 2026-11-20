import { expect, test } from '@fixtures';

test('the panel title names the order', async ({ page }) => {
  await page.goto('/');
  const key = page.locator('.details-panel__header > span');
  const title = page.locator('.details-panel__title');

  // Only the order number matters here: the rest of the title may change.
  await expect(title).toContainText('SO-10042');
  // When every word of the text matters, compare all of it.
  await expect(title).toHaveText('Sales Order SO-10042 · Item 10');
  // The header holds the key alone, so an exact match is the right check.
  await expect(key).toHaveText('SO-10042');
});
