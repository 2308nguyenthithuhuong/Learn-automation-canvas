import { attachStepShot, expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanelSubject, openFirstRow, widget } from '@utils/grid';

test('the first order of the SO grid opens in the details panel', async ({ page }) => {
  const grid = widget(page, 'SO');

  await test.step('Step 1: open the app', async () => {
    await openAuthenticatedApp(page);
  });

  await test.step('Step 2: the SO grid is painted', async () => {
    await expect(grid.locator('canvas')).toBeVisible({ timeout: 15_000 });
    await attachStepShot(page, 2, 'SO grid painted');
  });

  await test.step('Step 3: the first order opens', async () => {
    await openFirstRow(page, grid);
    await expect(detailsPanelSubject(page)).toHaveText('SO-10001');
    await attachStepShot(page, 3, 'first order opened');
  });
});
