import { expect, test } from '@fixtures';

test('the order gets confirmed', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');

  // TODO: this reads the value ONCE. Poll it instead, with a timeout long enough for ~7 s.
  expect(await stage.innerText()).toBe('Order Confirmed');
});
