import { expect, test } from '@fixtures';
import { apiSend, openAuthenticatedApp } from '@utils/app';
import { openFirstRow, panelWhen, rowDetailValues, widget } from '@utils/grid';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

test('the panel shows the new requested date of SO-10001', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');
  await openFirstRow(page, grid);

  const newDate = inDays(90);
  const response = await apiSend(page, 'POST', 'ops/actions/change_delivery_date/run', {
    orderId: 'so-10001',
    fields: { 'New Requested Date': newDate, Reason: 'Customer request' },
  });
  expect(response.status(), 'the backend refused the action').toBe(202);

  // TODO: one read sees the OLD date — wait with panelWhen until 'Requested Date' is newDate (30 s)
  const values = await rowDetailValues(page);
  expect(values['Requested Date'], 'the panel still shows the old date').toBe(newDate);

  // TODO: from the returned values, log `SO-10001 is now due <date>` and check the order number
  void panelWhen;
});
