import { attachStepShot, expect, test } from '@fixtures';
import { detailsPanelSubject, openGridRow, openRowContextActions, widget } from '@utils/grid';

test('open a row and its actions on a slow, live canvas grid', async ({ page }) => {
  await page.goto('/');
  const grid = widget(page, 'Sales Order Items');

  // TODO Step 1: open row 3, expect SO-10004, attachStepShot(page, 1, 'row 3 opened')

  // TODO Step 2: openRowContextActions on row 1, expect the menu title "Actions for SO-10002",
  //              attachStepShot(page, 2, 'actions of row 1'), press Escape, expect the menu to be gone
});
