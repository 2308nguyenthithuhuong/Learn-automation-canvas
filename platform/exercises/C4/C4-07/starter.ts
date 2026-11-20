import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { soleGridWidget, type FilterRule } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('add two rules to the shared filter and take exactly those back', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await soleGridWidget(page, 'Sales Orders');
  await waitForGridBody(grid);

  const wanted: FilterRule[] = [
    { property: 'Material Number', value: '1020' },
    { property: 'Plant', value: ['A310'] },
    { property: 'Active Stage', value: ['Order Confirmed'] },
  ];
  let added: string[] = [];
  try {
    await test.step('add the rules the filter does not have yet', async () => {
      // TODO 1: added = await addGridFilterRules(page, grid, wanted); log it as `added: ...`
      console.log(`added: ${added.join(', ')}`);
      expect(added, 'Material Number was already there, so only two rules are new').toEqual(['Plant', 'Active Stage']);
    });

    await test.step('two orders are confirmed at plant A310', async () => {
      await expect(grid.locator('.pagination__info')).toContainText('out of 2', { timeout: 15_000 });
    });
  } finally {
    // TODO 2: remove exactly the rules this test added, with removeGridFilterRules inside restoreQuietly
    void restoreQuietly;
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
