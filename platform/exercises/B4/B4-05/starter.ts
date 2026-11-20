import { expect, test } from '@fixtures';

test('read the tab names and the order key', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  const key = page.locator('.details-panel__header > span');
  const bar = page.locator('.detail-tabs-area__tabs');

  // TODO 1: wait for the 7 tabs with a web-first assertion

  // TODO 2: read the tab names with allInnerTexts() and log them: console.log('tabs:', JSON.stringify(names))

  // TODO 3: read the key with innerText() and log it: console.log('order:', ...)

  // TODO 4: log the tab bar's textContent() and innerText() and compare them
});
