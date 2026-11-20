import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('open rows 0 and 2 of the canvas grid by coordinates', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');
  await expect(canvas).toBeVisible();

  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');

  await page.mouse.dblclick(box.x + 120, box.y + 15 + 0 * CANVAS_ROW_HEIGHT);
  await expect(subject).toHaveText('SO-10001');

  await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * CANVAS_ROW_HEIGHT);
  await expect(subject).toHaveText('SO-10003');
});
