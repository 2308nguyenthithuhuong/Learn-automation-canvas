import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('open rows 0 and 2 of the canvas grid by coordinates', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');
  await expect(canvas).toBeVisible();

  // TODO 1: read the canvas position with boundingBox()

  // TODO 2: double-click row 0, then expect the panel header to be SO-10001

  // TODO 3: double-click row 2, then expect the panel header to be SO-10003
});
