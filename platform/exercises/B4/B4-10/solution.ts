import { expect, test } from '@fixtures';

test('read a row of the collapsed Logistics section', async ({ page }) => {
  await page.goto('/');

  // CSS reads the DOM, hidden rows included.
  const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
  await expect(row).toBeAttached();
  await expect(row).toBeHidden();
  await expect(row.locator('td')).toHaveText('FCA');

  // Once the section is open, the row is in the accessibility tree again.
  await page.getByRole('button', { name: /Logistics/ }).click();
  await expect(page.getByRole('row', { name: /Incoterms/ })).toBeVisible();
});
