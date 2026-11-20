import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('open the row actions of row 1 from its context menu', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');
  const y = box.y + 15 + 1 * CANVAS_ROW_HEIGHT;

  // TODO: inside expect(async () => { ... }).toPass():
  //   right-click row 1, click the "Show Actions" link, expect '.action-menu' to be visible

  // TODO: expect the action menu title to be "Actions for SO-10002"
});
