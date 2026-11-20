import { expect, test } from '@fixtures';

test('read where the canvas grid is on the page', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();

  // TODO 1: const box = await canvas.boundingBox();
  // TODO 2: fail clearly when box is null
  // TODO 3: print it: console.log(JSON.stringify(box));
  // TODO 4: expect the height to be 200 (8 rows x 25 px)
});
