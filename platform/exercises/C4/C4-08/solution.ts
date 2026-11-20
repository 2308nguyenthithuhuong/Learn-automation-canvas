import { expect, restoreQuietly, significant, test, automatedOn } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanelSubject, narrowToRow, rowDetailValue } from '@utils/grid';

automatedOn('practice-test');

test('SO-10007 is a confirmed Contoso order', async ({ page, problems }) => {
  await openAuthenticatedApp(page, '/ops/dashboard?dashboardId=dash-so');

  const { restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10007' }]);
  try {
    await expect(detailsPanelSubject(page)).toHaveText('SO-10007');
    expect(await rowDetailValue(page, 'Customer'), 'customer of SO-10007').toBe('Contoso');
    expect(await rowDetailValue(page, 'Active Stage'), 'stage of SO-10007').toBe('Order Confirmed');
  } finally {
    await restoreQuietly(restore, 'the Sales Order Items filter');
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
