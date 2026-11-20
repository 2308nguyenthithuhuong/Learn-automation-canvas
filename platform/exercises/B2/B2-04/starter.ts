import { expect, test } from '@fixtures';

test('find the search boxes by placeholder and the modal title by text', async ({ page }) => {
  await page.goto('/');

  // TODO 1: the dashboard search box (placeholder "Search orders…"): fill SO-10003 and check its value

  await page.getByRole('button', { name: 'Search' }).click();

  // TODO 2: expect the modal title "Global Search" to be visible (getByText)

  // TODO 3: the modal input (placeholder "Order number"): fill SO-10003 and check its value
});
