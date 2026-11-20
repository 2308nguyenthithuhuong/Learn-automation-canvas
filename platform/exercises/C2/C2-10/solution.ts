import { expect, test } from '@fixtures';
import type { Locator, Page } from '@playwright/test';
import { CANVAS_ROW_HEIGHT, detailsPanelSubject, widget } from '@utils/grid';

/** Double-click the `row`-th row (0-based) of a canvas grid and wait until the panel names a row. */
async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    await expect(scope.locator('.data-table__skeleton'), 'the grid is still loading').toHaveCount(0, { timeout: 1_000 });
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box — the widget has not painted');
    await page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT);
    await expect
      .poll(async () => ((await detailsPanelSubject(page).textContent()) ?? '').trim(), {
        message: `the details panel never named a row after double-clicking row ${row}`,
        timeout: 1_000,
      })
      .toMatch(/^(?!please select|loading)./i);
  }).toPass({ timeout: 20_000 });
}

test('open rows with my own openGridRow on a slow grid', async ({ page }) => {
  await page.goto('/');
  const grid = widget(page, 'Sales Order Items');

  await openGridRow(page, grid, 3);
  await expect(detailsPanelSubject(page)).toHaveText('SO-10004');

  await openGridRow(page, grid, 0);
  await expect(detailsPanelSubject(page)).toHaveText('SO-10001');
});
