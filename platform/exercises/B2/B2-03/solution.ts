import { expect, test } from '@fixtures';

test('find the heading and the Actions button by role', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Order Management' })).toBeVisible();

  await page.getByRole('button', { name: 'Actions', exact: true }).click();
});
