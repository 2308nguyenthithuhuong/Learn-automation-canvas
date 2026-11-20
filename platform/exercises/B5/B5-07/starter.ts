import { expect, test } from '@fixtures';

test('the order gets confirmed', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');

  // "Wait to be safe" — passes on a fast day, fails on a slow one. Here it always fails.
  await page.waitForTimeout(5_000);
  expect(await stage.innerText()).toBe('Order Confirmed');
});
