import { attachStepShot, automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { canvasRowCount, captureFeedRows, openGridRow, rowDetailValue, widget } from '@utils/grid';

// TODO: the C1 skeleton — environment guard

test('one grid, three ways to read it', async ({ page, problems }) => {
  const grid = widget(page, 'SO');
  // TODO: start capturing the feed, then open the app

  // TODO Step 1: count the rows three ways (pagination bar, feed rows, canvas pixels)
  //   log `rows: pagination=<a> feed=<b> pixels=<c>`, expect all three to be 6, attachStepShot(page, 1, ...)

  // TODO Step 2: the quantity of SO-10003 (row 2) from the panel and from the feed
  //   log `SO-10003 quantity: panel=<x> feed=<y>`, expect them equal, attachStepShot(page, 2, ...)

  // TODO: a comment — which way would you pick for each value, and why?

  // TODO: the three significant(problems.*) checks
  void [attachStepShot, automatedOn, expect, significant, openAuthenticatedApp, canvasRowCount, captureFeedRows, openGridRow, rowDetailValue, grid, problems];
});
