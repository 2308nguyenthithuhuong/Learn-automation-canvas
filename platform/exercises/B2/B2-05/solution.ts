import { expect, test } from '@fixtures';

test('the Sales Orders widget title is shown', async ({ page }) => {
  await page.goto('/');

  // A plain string matches a substring, so it also hit "Sales Orders Archive".
  const title = page.getByText('Sales Orders', { exact: true });
  await expect(title).toBeVisible();
  await expect(title).toHaveText('Sales Orders');

  await page.getByRole('button', { name: 'Refresh' }).click();
});
