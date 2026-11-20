import { expect, test } from '@fixtures';

test('the Sales Orders widget title is shown', async ({ page }) => {
  await page.goto('/');

  // This fails. Run it, read the log, then fix the locator (do not reach for .first()).
  const title = page.getByText('Sales Orders');
  await expect(title).toBeVisible();
  await expect(title).toHaveText('Sales Orders');

  await page.getByRole('button', { name: 'Refresh' }).click();
});
