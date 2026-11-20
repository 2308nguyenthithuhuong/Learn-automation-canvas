import { attachStepShot, expect, test } from '@fixtures';
import { detailsPanelSubject, openGridRow, openRowContextActions, widget } from '@utils/grid';

test('open a row and its actions on a slow, live canvas grid', async ({ page }) => {
  await page.goto('/');
  const grid = widget(page, 'Sales Order Items');

  await test.step('Step 1: open row 3', async () => {
    await openGridRow(page, grid, 3);
    // Web-first: the panel may still say "Loading…" when the helper returns.
    await expect(detailsPanelSubject(page), 'row 3 should be SO-10004').toHaveText('SO-10004');
    await attachStepShot(page, 1, 'row 3 opened');
  });

  await test.step('Step 2: open the actions of row 1', async () => {
    await openRowContextActions(page, grid, 1);
    const menu = page.locator('.action-menu');
    await expect(menu.locator('.modal-card__title'), 'the menu should belong to row 1').toHaveText('Actions for SO-10002');
    await attachStepShot(page, 2, 'actions of row 1');
    await page.keyboard.press('Escape');
    await expect(menu, 'Escape should close the action menu').toHaveCount(0);
  });
});
