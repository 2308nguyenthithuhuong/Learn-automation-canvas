import { expect, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanelSubject, narrowToRow, rowDetailValue } from '@utils/grid';

automatedOn('practice-test');

test('SO-10007 is a confirmed Contoso order', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');

  const { restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10007' }]);
  await expect(detailsPanelSubject(page)).toHaveText('SO-10007');
  expect(await rowDetailValue(page, 'Customer'), 'customer of SO-10007').toBe('Contoso');
  expect(await rowDetailValue(page, 'Active Stage'), 'stage of SO-10007').toBe('Order Confirmed');
  // TODO: the checks above may throw — restore() must run anyway. Wrap them in try/finally
  //       and call restore inside restoreQuietly (from '@fixtures').
  void restore;

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
