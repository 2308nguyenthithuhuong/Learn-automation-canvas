import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { addFilterRule, openAdvancedFilter, removeGridFilterRules, saveAdvancedFilter, soleGridWidget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('exclude two plants with an "Is not" rule', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await soleGridWidget(page, 'Sales Orders');
  await waitForGridBody(grid);
  await expect(grid.locator('.pagination__info')).toContainText('out of 20');

  try {
    await test.step('add Plant Is not A301, B200 next to the curated rule', async () => {
      await openAdvancedFilter(page, grid);
      await addFilterRule(page, 'Plant', { operator: 'Is not', value: ['A301', 'B200'] });
      await saveAdvancedFilter(page);
    });

    await test.step('the grid drops both plants', async () => {
      await expect(grid.locator('.pagination__info'), 'Plant Is not A301, B200 should leave 8 rows').toContainText('out of 8', { timeout: 15_000 });
    });
  } finally {
    await restoreQuietly(() => removeGridFilterRules(page, grid, ['Plant']), 'the Plant rule of Sales Order Items');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
