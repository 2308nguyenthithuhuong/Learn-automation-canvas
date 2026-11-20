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
    const { width, height } = c;
    const pixels = context.getImageData(0, 0, width, height).data;

    // Ink per scanline, measured against the line's own first pixel: zebra stripes read as background.
    const inked: number[] = [];
    for (let y = 0; y < height; y += 1) {
      const line = y * width * 4;
      let count = 0;
      for (let x = 0; x < width; x += 1) {
        const p = line + x * 4;
        const diff = Math.abs(pixels[p] - pixels[line]) + Math.abs(pixels[p + 1] - pixels[line + 1]) + Math.abs(pixels[p + 2] - pixels[line + 2]);
        if (diff > 60) count += 1;
      }
      inked.push(count);
    }

    // A near-full-width line in the bottom band is a scrollbar drawn into the canvas, not a row.
    const scrollbar = inked.findIndex((count, y) => y >= height - 16 && count > width * 0.5);
    const end = scrollbar === -1 ? height : scrollbar;

    const rows = new Set<number>();
    for (let y = 0; y < end; y += 1) if (inked[y] > 3) rows.add(Math.floor(y / rowHeight));
    return rows.size;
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
