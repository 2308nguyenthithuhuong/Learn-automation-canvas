import { expect, type Locator, type Page } from '@playwright/test';
import { waitForGridBody } from './loading';

/** Height of one canvas row in CSS pixels. Measured on the app, not declared anywhere in its DOM. */
export const CANVAS_ROW_HEIGHT = 25;

/** Escape text for use inside a RegExp. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A dashboard widget, found by the exact title in its header. */
export function widget(page: Page, title: string): Locator {
  return page.locator('app-widget-container').filter({
    has: page
      .locator('.widget-header__title')
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(title)}\\s*$`) }),
  });
}

/** The details panel header: "Please select a row" until a row is open, then the row's key. */
export function detailsPanelSubject(page: Page): Locator {
  return page.locator('.details-panel .details-panel__header > span');
}

/**
 * Double-click the `row`-th data row (0-based) of a canvas grid and wait until the details panel
 * names a row. Rows are pixels, so the pointer position is the only handle; the click is retried
 * because the canvas becomes visible before it has painted.
 */
export async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    if (!(await waitForGridBody(scope, 10_000))) throw new Error('the grid is empty — no row to open');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box — the widget did not render');
    await page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT);
    await expect
      .poll(async () => ((await detailsPanelSubject(page).textContent()) ?? '').trim(), {
        message: 'the details panel never named a row',
        timeout: 3_000,
      })
      .toMatch(/^(?!please select)./i);
  }).toPass({ timeout: 30_000 });
}

/** `openGridRow` at row 0. */
export async function openFirstRow(page: Page, scope: Locator): Promise<void> {
  await openGridRow(page, scope, 0);
}

/**
 * Right-click a canvas row and open its action menu through the "Show Actions" link. The link is
 * clicked inside the retry, because the context menu is re-rendered while the grid repaints.
 */
export async function openRowContextActions(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    if (!(await waitForGridBody(scope, 10_000))) throw new Error('the grid is empty — no row to right-click');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box');
    await page.mouse.click(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT, { button: 'right' });
    const showActions = page.getByRole('link', { name: 'Show Actions' });
    await expect(showActions, `right-click never opened the context menu on row ${row}`).toBeVisible({
      timeout: 3_000,
    });
    await showActions.click({ timeout: 3_000 });
    await expect(page.locator('.action-menu'), 'the action menu did not open').toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
}

/** Move the mouse away from the grid headers, whose hover popovers can cover other controls. */
export async function parkPointer(page: Page): Promise<void> {
  await page.mouse.move(5, 700);
}
