import { expect, test } from '@fixtures';

test('find the below-zero weeks of material 102047 by colour', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('table', { name: 'Inventory projection' })).toBeVisible();
  // Column headers: Material, Target, W01 … W08 — same order as the cells of a row.
  const headers = await page.locator('.projection thead th').allTextContents();

  const swatch = page.locator('.legend-item', { hasText: 'Below zero' }).locator('.legend-swatch');
  const belowZero = await swatch.evaluate((el) => getComputedStyle(el).backgroundColor);

  const colours = await page
    .locator('.projection tr[data-material="102047"] td')
    .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).backgroundColor));

  const weeks = headers.filter((_, i) => colours[i] === belowZero);
  console.log(`Below zero is ${belowZero}: ${weeks.join(', ')}`);
  expect(weeks).toEqual(['W04', 'W07']);
});
