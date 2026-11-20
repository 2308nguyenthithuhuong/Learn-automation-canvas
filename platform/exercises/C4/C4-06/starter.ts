import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanelSubject, openFirstRow, rowDetailValue, setGridFilter, soleGridWidget, type FilterRule } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('SO-10002 belongs to Contoso', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await soleGridWidget(page, 'Sales Orders');
  await waitForGridBody(grid);
  const mine: FilterRule = { property: 'Sales Order Number', value: 'SO-10002' };

  try {
    await test.step('narrow the grid to SO-10002', async () => {
      await setGridFilter(page, grid, [mine]);
    });

    await test.step('open it and check the customer', async () => {
      await openFirstRow(page, grid);
      await expect(detailsPanelSubject(page)).toHaveText('SO-10002');
      expect(await rowDetailValue(page, 'Customer')).toBe('Contoso');
    });
  } finally {
    // "Leave the grid clean for the next test."
    await restoreQuietly(() => setGridFilter(page, grid, []), 'the Sales Order Items filter');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
