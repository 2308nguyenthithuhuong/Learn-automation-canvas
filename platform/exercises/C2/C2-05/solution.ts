import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('open row 2 even though the canvas paints late', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');

  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');

  // Click and check as one unit: a click that landed on the still-blank canvas is simply retried.
  await expect(async () => {
    await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * CANVAS_ROW_HEIGHT);
    await expect(subject, 'the details panel should name the opened order').toHaveText('SO-10003', { timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
});
