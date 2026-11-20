import { expect, test } from '@fixtures';

test('read a row of the collapsed Logistics section', async ({ page }) => {
  await page.goto('/');

  // Fails while Logistics is collapsed: getByRole cannot see display:none rows. Read the log.
  const incoterms = page.getByRole('row', { name: /Incoterms/ });
  await expect(incoterms).toContainText('FCA');

  // TODO 1: read the row with a CSS locator: attached, hidden, cell text FCA

  // TODO 2: expand Logistics, then getByRole('row', ...) sees the row: expect it visible
});
