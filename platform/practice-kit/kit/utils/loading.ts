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
