import { attachStepShot, expect, test } from '@fixtures';

test('read a column popover, export, and scroll the canvas', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  await expect(canvas).toBeVisible();

  await page.locator('table.table-header th', { hasText: 'Active Stage' }).hover();
  await expect(page.getByRole('tooltip')).toContainText('the stage the order is currently in');

  // TODO: the popover now covers the toolbar — move the pointer away first
  await page.getByRole('button', { name: 'Export' }).click();

  // TODO: point at the canvas, wheel down, attachStepShot(page, 1, 'scrolled down')
  // TODO: wheel right, attachStepShot(page, 2, 'scrolled right')
});
