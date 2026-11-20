import { expect, test } from '@fixtures';

test('find the search boxes by placeholder and the modal title by text', async ({ page }) => {
  await page.goto('/');

  const dashboardSearch = page.getByPlaceholder('Search orders');
  await dashboardSearch.fill('SO-10003');
  await expect(dashboardSearch).toHaveValue('SO-10003');

  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('Global Search')).toBeVisible();

  const orderNumber = page.getByPlaceholder('Order number');
  await orderNumber.fill('SO-10003');
  await expect(orderNumber).toHaveValue('SO-10003');
});
