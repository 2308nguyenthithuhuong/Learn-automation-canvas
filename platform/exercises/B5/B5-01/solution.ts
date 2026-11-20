import { expect, test } from '@fixtures';

test('click waits for the button to become enabled', async ({ page }) => {
  await page.goto('/');
  const load = page.getByRole('button', { name: 'Load details' });

  // One second is shorter than the button stays disabled: the click gives up.
  await expect(load.click({ timeout: 1_000 })).rejects.toThrow(/Timeout 1000ms/);

  // With the default actionTimeout (5 s) the click waits until the button is enabled.
  await load.click();
  await expect(page.locator('#load-result')).toHaveText('Details loaded');
});
