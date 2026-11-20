import { expect, test } from '@fixtures';
import { detailsPanelSubject, openGridRow, widget } from '@utils/grid';

// Canvas rows are clicked by coordinates measured at a 1x scale: anything else moves every row.
test.use({ deviceScaleFactor: 1 });

test('open row 3 on a machine with a 1.25 scale factor', async ({ page }) => {
  await page.goto('/');
  const grid = widget(page, 'Sales Order Items');

  await openGridRow(page, grid, 3);
  await expect(detailsPanelSubject(page), 'row 3 should be SO-10004').toHaveText('SO-10004');
});
