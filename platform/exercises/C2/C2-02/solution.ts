import { expect, test } from '@fixtures';

test('open the only row of a filtered grid', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');
  await expect(canvas).toBeVisible();

  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');
  // Row 0 sits at the top edge of the canvas: its middle is about 15 px down.
  await page.mouse.dblclick(box.x + 120, box.y + 15);

  await expect(subject, 'the details panel should name the order that was opened').toHaveText('SO-10001');
});
