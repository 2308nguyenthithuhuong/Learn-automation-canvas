import { attachStepShot, expect, test } from '@fixtures';
import { parkPointer } from '@utils/grid';

test('read a column popover, export, and scroll the canvas', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();

  await page.locator('table.table-header th', { hasText: 'Active Stage' }).hover();
  await expect(page.getByRole('tooltip')).toContainText('the stage the order is currently in');

  // The popover belongs to the header cell and covers the toolbar until the pointer leaves it.
  await parkPointer(page);
  await expect(page.getByRole('tooltip'), 'the header popover should close once the pointer leaves').toHaveCount(0);
  await page.getByRole('button', { name: 'Export' }).click();

  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 200);
  await attachStepShot(page, 1, 'scrolled down');
  await page.mouse.wheel(1200, 0);
  await attachStepShot(page, 2, 'scrolled right');
});
