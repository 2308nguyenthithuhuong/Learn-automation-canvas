import { expect, test } from '@fixtures';
import { apiSend, openAuthenticatedApp } from '@utils/app';
import { openFirstRow, panelWhen, widget } from '@utils/grid';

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

  const values = await panelWhen(page, grid, (v) => v['Requested Date'] === newDate, `SO-10001 does not show the new requested date ${newDate} yet`, 30_000);
  console.log(`SO-10001 is now due ${values['Requested Date']}`);
  expect(values['Sales Order Number'], 'the panel re-opened another order').toBe('SO-10001');
});
