import { expect, test } from '@fixtures';

test('open the order even when clicks are swallowed', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Open order SO-10042' });

  // Each attempt gives the URL 3 s to change; all attempts together get 20 s.
  await expect(async () => {
    await link.click();
    await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });
  }).toPass({ timeout: 20_000 });

  await expect(page.locator('#order-key')).toHaveText('SO-10042');
});
