import { expect, test } from '@fixtures';

test('the order gets confirmed', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');

  // Wait for the condition, not for a guessed duration: done as soon as it is true.
  await expect(stage).toHaveText('Order Confirmed', { timeout: 15_000 });
});
