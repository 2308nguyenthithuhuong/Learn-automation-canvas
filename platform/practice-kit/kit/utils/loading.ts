import { expect, type Locator, type Page } from '@playwright/test';

/** The placeholder a grid shows while its rows are in flight. */
export const GRID_SKELETON = '.data-table__skeleton';

/** The grid body: a <canvas>. Absent before the first paint and on an empty grid. */
export const GRID_CANVAS = '.canvas-sheet canvas';

/** What a grid renders instead of its canvas when nothing matches. */
export const EMPTY_GRID = 'No results were found';

/** Wait until the grid's loading placeholder is gone. Scope it to one widget. */
export async function waitForNoSkeleton(scope: Locator | Page, timeout = 30_000): Promise<void> {
  await expect(scope.locator(GRID_SKELETON), 'the grid never finished loading').toHaveCount(0, { timeout });
}

/**
 * Wait for a grid to settle and say which way: `true` = it painted rows, `false` = it is empty.
 * A scope that matches nothing at all is reported separately ("absent"), because that is a
 * different problem from a grid that has not painted yet.
 */
export async function waitForGridBody(scope: Locator | Page, timeout = 30_000): Promise<boolean> {
  const present = 'count' in scope ? () => scope.count() : async () => 1;
  await waitForNoSkeleton(scope, timeout);
  const canvas = scope.locator(GRID_CANVAS);
  const empty = scope.getByText(EMPTY_GRID);
  await expect
    .poll(
      async () => {
        if ((await present()) === 0) return 'absent';
        if (await canvas.count()) return 'painted';
        if (await empty.count()) return 'empty';
        return 'blank';
      },
      { message: 'the grid never settled ("absent" = the widget is not on the page)', timeout },
    )
    .toMatch(/^(painted|empty)$/);
  return (await canvas.count()) > 0;
}

/** The spinner an action dialog paints over its body until the real form arrives. */
const DIALOG_SPINNER = '.action-layout__loading';

/** Wait for an action dialog to swap its spinner for the form: Submit is clickable before that, and does nothing. */
export async function waitForDialogForm(dialog: Locator, action: string, timeout = 15_000): Promise<void> {
  await expect(dialog.locator(DIALOG_SPINNER), `the ${action} dialog never finished loading its form`).toHaveCount(0, { timeout });
}

/**
 * Keep `check` passing for the whole of `ms` — the shape a NEGATIVE assertion needs. A poll or
 * `not.toBeVisible()` passes on its first read, which only proves the change had not arrived yet.
 * `check` throws (failure propagates) or returns false (reported as `false`).
 */
export async function holdsFor(page: Page, ms: number, check: () => Promise<unknown>, every = 500): Promise<boolean> {
  const deadline = Date.now() + ms;
  if ((await check()) === false) return false;
  while (Date.now() < deadline) {
    await page.waitForTimeout(Math.min(every, Math.max(0, deadline - Date.now())));
    if ((await check()) === false) return false;
  }
  return true;
}

/** The texts of a menu's items once some exist and two reads `quietMs` apart agree. */
export async function settledItems(items: Locator, { timeout = 10_000, quietMs = 500 }: { timeout?: number; quietMs?: number } = {}): Promise<string[]> {
  await expect(items.first(), 'the menu never mounted any item').toBeAttached({ timeout });
  const read = async () => (await items.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  let previous = await read();
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    await items.page().waitForTimeout(quietMs);
    const current = await read();
    if (current.join('\n') === previous.join('\n')) return current;
    previous = current;
  }
  return previous;
}
