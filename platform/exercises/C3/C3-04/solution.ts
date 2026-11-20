import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openDetailsTab, openGridRow, readRowAlerts, rowDetailValue, widget } from '@utils/grid';

test('read the alerts of two orders', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');

  await openGridRow(page, grid, 3);
  await openDetailsTab(page, 'Alerts');
  expect(await readRowAlerts(page), 'SO-10004 alerts').toEqual([
    { code: 'DUE-SOON', description: 'Requested delivery date is less than one month away', severity: 'Medium' },
    { code: 'PRIORITIZED', description: 'The order is prioritized', severity: 'Info' },
  ]);

  // The panel stays on the Alerts tab when another row is opened.
  await openGridRow(page, grid, 4);
  await expect(page.locator('.details-panel .details-panel__header > span')).toHaveText('SO-10005');
  expect(await readRowAlerts(page), 'a delivered order carries no alert').toEqual([]);

  // rowDetailValue reads whichever tab is open: go back to Details first.
  await openDetailsTab(page, 'Details');
  expect(await rowDetailValue(page, 'Active Stage'), 'SO-10005 stage').toBe('Delivered');
});
