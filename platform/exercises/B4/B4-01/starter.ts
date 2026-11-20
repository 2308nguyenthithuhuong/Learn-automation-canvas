import { expect, test } from '@fixtures';

test('the details panel opens with seven tabs', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('.details-panel__header > span');
  // Careful: this locator matches more than the tab titles. Run it, read the count, then fix it.
  const tabs = page.locator('[class*="detail-tabs-area__tabs--title"]');

  // TODO 1: expect the header to be visible

  // TODO 2: expect exactly 7 tabs
});
