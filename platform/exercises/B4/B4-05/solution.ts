import { expect, test } from '@fixtures';

test('read the tab names and the order key', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  const key = page.locator('.details-panel__header > span');
  const bar = page.locator('.detail-tabs-area__tabs');

  // allInnerTexts() does not wait: make sure the panel is drawn first.
  await expect(tabs).toHaveCount(7);
  const names = await tabs.allInnerTexts();
  console.log('tabs:', JSON.stringify(names));

  const order = await key.innerText();
  console.log('order:', order);

  // textContent includes the hidden truncated captions; innerText is what a user sees.
  const all = await bar.textContent();
  const visible = await bar.innerText();
  console.log('textContent:', all);
  console.log('innerText:', visible);
});
