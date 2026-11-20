import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';
import { widget } from '@utils/grid';

const SKELETON = '.data-table__skeleton';
const CANVAS = '.canvas-sheet canvas';
const EMPTY = 'No results were found';

/** true = the grid painted rows, false = it reported itself empty; throws when the widget is absent. */
async function waitForGridBody(scope: Locator, timeout = 10_000): Promise<boolean> {
  await expect(scope.locator(SKELETON), 'the grid never finished loading').toHaveCount(0, { timeout });
  const canvas = scope.locator(CANVAS);
  const empty = scope.getByText(EMPTY);
  await expect
    .poll(
      async () => {
        if ((await scope.count()) === 0) return 'absent';
        if (await canvas.count()) return 'painted';
        if (await empty.count()) return 'empty';
        return 'blank';
      },
      { message: 'the grid never settled ("absent" = the widget is not on the page at all)', timeout },
    )
    .toMatch(/^(painted|empty)$/);
  return (await canvas.count()) > 0;
}

test('a grid with rows reports painted', async ({ page }) => {
  await page.goto('/');
  expect(await waitForGridBody(widget(page, 'Sales Order Items'))).toBe(true);
});

test('a grid with no rows reports empty', async ({ page }) => {
  await page.goto('/?rows=0');
  expect(await waitForGridBody(widget(page, 'Sales Order Items'))).toBe(false);
});

test('a widget that is not on the page is an error, not an empty grid', async ({ page }) => {
  await page.goto('/');
  await expect(waitForGridBody(widget(page, 'Missing Widget'), 3_000)).rejects.toThrow();
});
