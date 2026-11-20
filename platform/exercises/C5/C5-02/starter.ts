import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { actionDialog, actionFormLabels, detailsPanelSubject, openDashboardGrid } from '@utils/grid';

automatedOn('practice-test');

test('open Add comment from the details panel and learn which order it is for', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');

  // TODO: open the first row, then the panel's Actions button, then '#Action_add_comment' —
  //       all in one call: openRowAction(page, grid, { action, keyField: 'Sales Order Number' }).
  //       It returns the row's order number.
  const key = '';
  void grid;
  console.log(`the action is for ${key}`);

  expect(key, 'openRowAction returns the key of the row it opened').toMatch(/^SO-\d{5}$/);
  await expect(detailsPanelSubject(page), 'the panel names the same order').toHaveText(key);
  await expect(actionDialog(page).locator('.modal-card__title')).toHaveText('Add comment');
  expect(await actionFormLabels(page)).toEqual(['Comment', 'Visible to customer']);

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
