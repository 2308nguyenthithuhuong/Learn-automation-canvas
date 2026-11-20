import { expect, test } from '@fixtures';
import { apiSend, openAuthenticatedApp } from '@utils/app';
import { openFirstRow, rowDetailValue, widget } from '@utils/grid';

test('the panel shows SO-10001 as prioritized once a colleague prioritized it', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');
  await openFirstRow(page, grid);
  expect(await rowDetailValue(page, 'Sales Order Number')).toBe('SO-10001');
  expect(await rowDetailValue(page, 'Is Prioritized'), 'SO-10001 starts unprioritized').toBe('No');

  // A colleague prioritizes the order through the API while our panel stays open.
  const response = await apiSend(page, 'POST', 'ops/actions/mark_prioritized/run', { orderId: 'so-10001', fields: { Reason: 'Customer Escalation' } });
  expect(response.status(), 'the backend refused the action').toBe(202);

  // The panel never refreshes itself: re-open the row on every round, then read.
  await expect(async () => {
    await openFirstRow(page, grid);
    expect(await rowDetailValue(page, 'Is Prioritized'), 'SO-10001 is not prioritized yet').toBe('Yes');
  }).toPass({ timeout: 30_000, intervals: [1_000] });
});
