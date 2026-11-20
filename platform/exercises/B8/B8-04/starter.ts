import { expect, test } from '@fixtures';

test('find the below-zero weeks of material 102047 by colour', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('table', { name: 'Inventory projection' })).toBeVisible();
  // Column headers: Material, Target, W01 … W08 — same order as the cells of a row.
  const headers = await page.locator('.projection thead th').allTextContents();

  // Measured on the page the day this spec was written.
  const belowZero = 'rgb(241, 161, 161)';
  // TODO 1: read the "Below zero" colour from its legend swatch instead (getComputedStyle)

  // TODO 2: read the background colour of every td of the 102047 row in ONE evaluateAll
  const colours: string[] = [];

  const weeks = headers.filter((_, i) => colours[i] === belowZero);
  console.log(`Below zero is ${belowZero}: ${weeks.join(', ')}`);
  expect(weeks).toEqual(['W04', 'W07']);
});
