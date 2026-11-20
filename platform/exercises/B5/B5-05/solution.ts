import { expect, test } from '@fixtures';

test('the order gets confirmed', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');

  // Ask again and again; the backend confirms the order after several seconds.
  await expect.poll(async () => stage.innerText(), { timeout: 15_000 }).toBe('Order Confirmed');
});
