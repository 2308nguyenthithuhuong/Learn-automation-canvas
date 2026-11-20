import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { CANVAS_ROW_HEIGHT, widget } from '@utils/grid';

/** How many rows the canvas has painted, read off its pixels. */
async function countPaintedRows(scope: Locator): Promise<number> {
  const canvas = scope.locator('canvas').first();
  await expect(canvas, 'no canvas to count rows on').toBeVisible({ timeout: 15_000 });
  return canvas.evaluate((element, rowHeight) => {
    const c = element as HTMLCanvasElement;
    const context = c.getContext('2d');
    if (!context) throw new Error('canvas has no 2d context');
    // TODO 1: read every pixel with context.getImageData(0, 0, c.width, c.height).data
    // TODO 2: for each scanline y, count the pixels that differ from the line's FIRST pixel by > 60
    // TODO 3: a line in the bottom 16 px that is inked over more than half the width is a scrollbar: stop above it
    // TODO 4: bucket the inked lines by Math.floor(y / rowHeight) into a Set; return its size
    void rowHeight;
    return 0;
  }, CANVAS_ROW_HEIGHT);
}

test('a canvas that has not painted yet counts 0 rows', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users?usersPaintMs=600000');
  expect(await countPaintedRows(widget(page, 'Users'))).toBe(0);
});

test('the users table paints 8 rows', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  await expect.poll(() => countPaintedRows(widget(page, 'Users')), { timeout: 10_000 }).toBe(8);
});

test('a wide users table has a scrollbar that is not a row', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users?wideUsers=true');
  await expect.poll(() => countPaintedRows(widget(page, 'Users')), { timeout: 10_000 }).toBe(7);
});
