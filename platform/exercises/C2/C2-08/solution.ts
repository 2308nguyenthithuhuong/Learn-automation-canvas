import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('open the row actions of row 1 from its context menu', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');
  const y = box.y + 15 + 1 * CANVAS_ROW_HEIGHT;

  // The grid refresh closes the context menu, so right-click and click "Show Actions" as one unit.
  await expect(async () => {
    await page.mouse.click(box.x + 120, y, { button: 'right' });
    const showActions = page.getByRole('link', { name: 'Show Actions' });
    await expect(showActions, 'right-click did not open the context menu').toBeVisible({ timeout: 1_000 });
    await showActions.click({ timeout: 1_000 });
    await expect(page.locator('.action-menu'), 'the action menu did not open').toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });

  await expect(page.locator('.action-menu .modal-card__title')).toHaveText('Actions for SO-10002');
});
