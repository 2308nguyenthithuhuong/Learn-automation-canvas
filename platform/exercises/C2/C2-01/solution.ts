import { expect, test } from '@fixtures';

test('read where the canvas grid is on the page', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();

  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box — it is not displayed');
  console.log(JSON.stringify(box));
  expect(box.height, 'the canvas should have room for 8 rows of 25 px').toBe(200);
});
