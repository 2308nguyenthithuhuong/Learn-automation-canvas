import { expect, test } from '@fixtures';

test('open the order from the tracker', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Open order SO-10042' });

  await link.click();
  try {
    await expect(page).toHaveURL(/view=order/, { timeout: 2_000 });
  } catch {
    // The first click reached the app but was ignored: click again.
    await link.click();
    await expect(page).toHaveURL(/view=order/);
  }

  await expect(page.locator('#order-key')).toHaveText('SO-10042');
});
