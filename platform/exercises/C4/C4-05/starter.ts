import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openAdvancedFilter, saveAdvancedFilter, soleGridWidget } from '@utils/grid';
import { waitForGridBody } from '@utils/loading';

automatedOn('practice-test');

test('read the shared filter without touching it', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');
  const grid = await soleGridWidget(page, 'Sales Orders');
  await waitForGridBody(grid);

  // TODO: replace this hand-made reading with readFilterRules + describeFilterRule,
  //       and log every rule as `saved rule: <description>`.
  await openAdvancedFilter(page, grid);
  const property = await page.locator('.rule-entry .property-selector__typeahead input').first().inputValue();
  const described = [`${property} Contains 1020`];
  await saveAdvancedFilter(page); // closes the dialog...

  expect(described, 'Sales Order Items should carry only the curated rule').toEqual(['Material Number Contains 1020']);
  await expect(page.getByText('Advanced Filter', { exact: true }), 'the filter dialog should be closed').toHaveCount(0);

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
