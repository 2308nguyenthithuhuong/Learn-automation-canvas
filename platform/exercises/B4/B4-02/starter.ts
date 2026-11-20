import { expect, test } from '@fixtures';

test('the panel title names the order', async ({ page }) => {
  await page.goto('/');
  const key = page.locator('.details-panel__header > span');
  const title = page.locator('.details-panel__title');

  // TODO 1: this fails — read "Received" in the log, then switch it to toContainText
  await expect(title).toHaveText('SO-10042');

  // TODO 2: assert the WHOLE title with toHaveText

  // TODO 3: assert the header key is exactly SO-10042
});
