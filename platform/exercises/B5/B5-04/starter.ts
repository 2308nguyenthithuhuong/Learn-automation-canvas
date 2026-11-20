import { expect, test } from '@fixtures';

test('open the order even when clicks are swallowed', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Open order SO-10042' });

  // TODO: retry "click + expect the URL (3 s)" with expect(async () => { ... }).toPass({ timeout: 20_000 })
  await link.click();
  await expect(page).toHaveURL(/view=order/);

  await expect(page.locator('#order-key')).toHaveText('SO-10042');
});
