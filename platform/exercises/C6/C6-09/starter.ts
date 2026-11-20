import { automatedOn, expect, restoreQuietly, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import { openDetailsTab, openFirstRow, readRowAlerts } from '@utils/grid';
import { holdsFor } from '@utils/loading';
import { findSeededOrder, has, stateWhen } from '@utils/orders';
import { salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

automatedOn('practice-test');

const SO = `${runStamp('c6-09')}1SOTST`;

/** Every wait this spec owns. The waits run one after another, so the test budget is their SUM. */
const BUDGET = { find: patience(60_000), ready: patience(30_000), hold: 5_000 };

test('a slow order is found within the test budget', async ({ page }) => {
  // TODO: the test budget must be the SUM of BUDGET's waits plus 30 s for sign-in and cleanup
  test.setTimeout(20_000);
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
  await openAuthenticatedApp(page);

  const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO, timeout: BUDGET.find });
  try {
    await stateWhen(page, grid, (s) => s.values['Active Stage'] === 'Order Confirmed' && has('NO-SUPPLY')(s.alerts), `${SO} is not confirmed with NO-SUPPLY yet`, BUDGET.ready);
    const held = await holdsFor(page, BUDGET.hold, async () => {
      await openFirstRow(page, grid);
      await openDetailsTab(page, 'Alerts');
      return (await readRowAlerts(page)).some((a) => a.code === 'NO-SUPPLY');
    });
    expect(held, `${SO} has no purchase order, so NO-SUPPLY must stay`).toBe(true);
  } finally {
    await restoreQuietly(restore, `the Sales Orders filter narrowed to ${SO}`);
  }
});
