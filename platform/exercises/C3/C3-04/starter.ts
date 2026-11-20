import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openDetailsTab, openGridRow, readRowAlerts, rowDetailValue, widget, type RowAlert } from '@utils/grid';

test('read the alerts of two orders', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');

  await openGridRow(page, grid, 3);
  // TODO 1: open the Alerts tab and read the alert cards
  const alerts: RowAlert[] = [];
  expect(alerts).toEqual([
    { code: 'DUE-SOON', description: 'Requested delivery date is less than one month away', severity: 'Medium' },
    { code: 'PRIORITIZED', description: 'The order is prioritized', severity: 'Info' },
  ]);

  // TODO 2: open row 4 (SO-10005) and expect it to have no alert at all

  // TODO 3: expect the 'Active Stage' of SO-10005 to be 'Delivered' (which tab is the panel on?)
  void [openDetailsTab, readRowAlerts, rowDetailValue];
});
