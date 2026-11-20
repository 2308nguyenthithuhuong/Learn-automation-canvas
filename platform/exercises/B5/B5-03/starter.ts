import { expect, test } from '@fixtures';

test('open the order from the tracker', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Open order SO-10042' });

  // The URL never changes. Read the log: which line fails, and did click() fail?
  await link.click();
  await expect(page).toHaveURL(/view=order/);

  await expect(page.locator('#order-key')).toHaveText('SO-10042');
});
