import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { describeFilterRule, readFilterRules, soleGridWidget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('read the shared filter without touching it', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await soleGridWidget(page, 'Sales Orders');
  await waitForGridBody(grid);

  const rules = await readFilterRules(page, grid);
  const described = rules.map(describeFilterRule);
  for (const line of described) console.log(`saved rule: ${line}`);

  expect(described, 'Sales Order Items should carry only the curated rule').toEqual(['Material Number Contains 1020']);
  await expect(page.getByText('Advanced Filter', { exact: true }), 'the filter dialog should be closed').toHaveCount(0);

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
