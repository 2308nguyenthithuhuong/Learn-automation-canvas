import { expect, test } from '@fixtures';

test('the details panel opens with seven tabs', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('.details-panel__header > span');
  // Exactly the title class: the hidden truncated captions carry a different class.
  const tabs = page.locator('span.detail-tabs-area__tabs--title');

  await expect(header).toBeVisible();
  await expect(tabs).toHaveCount(7);
});
