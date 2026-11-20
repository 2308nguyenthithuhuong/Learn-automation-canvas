import { expect, test } from '@fixtures';
import type { Locator, Page } from '@playwright/test';
import { CANVAS_ROW_HEIGHT, detailsPanelSubject, widget } from '@utils/grid';

/** Double-click the `row`-th row (0-based) of a canvas grid and wait until the panel names a row. */
async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  // TODO: implement — see the lesson. Retry the whole "click + verify" with toPass().
}

test('open rows with my own openGridRow on a slow grid', async ({ page }) => {
  await page.goto('/');
  const grid = widget(page, 'Sales Order Items');

  await openGridRow(page, grid, 3);
  await expect(detailsPanelSubject(page)).toHaveText('SO-10004');

  await openGridRow(page, grid, 0);
  await expect(detailsPanelSubject(page)).toHaveText('SO-10001');
});
