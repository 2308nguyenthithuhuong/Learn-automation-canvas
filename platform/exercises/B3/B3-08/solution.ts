import { expect, test } from '@fixtures';

const ROW_HEIGHT = 25;

test('double-click, right-click and hover on the dashboard', async ({ page }) => {
  await page.goto('/');
  const widget = (title: string) => page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: new RegExp(`^\\s*${title}\\s*$`) }),
  });
  // Rows are pixels: a row is reached by its position inside the grid's canvas.
  const row = (index: number) => ({ position: { x: 40, y: index * ROW_HEIGHT + ROW_HEIGHT / 2 } });

  const salesGrid = widget('Sales Orders').locator('canvas');
  await expect(salesGrid).toBeVisible();
  await salesGrid.dblclick(row(1)); // SO-10002 is the second row
  await expect(page.locator('#row-detail')).toHaveText('Opened SO-10002');
  await expect(page.locator('.details-panel__header')).toHaveText('SO-10002');

  await widget('Purchase Orders').locator('canvas').click({ button: 'right', ...row(0) }); // PO-20001
  await page.getByRole('link', { name: 'Show Actions' }).click();

  await widget('Sales Orders Archive').getByRole('button', { name: 'Advanced filter' }).hover();
  await expect(page.getByRole('tooltip')).toHaveText('Advanced filter for Sales Orders Archive');
});
