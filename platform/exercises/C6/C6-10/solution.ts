/**
 * TC-6100 — An unconfirmed order older than 10 days carries the overdue alert.
 * Rule: confirmedQuantity 0 → Pending Confirmation + PEND-CONF; created ≥ 11 days ago → also PEND-OVERDUE.
 * Out of scope: the alert e-mails, other alert codes.
 */
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import { openDetailsTab, rowDetailValue } from '@utils/grid';
import { expectAlert, has, openOrderWhen } from '@utils/orders';
import { salesOrder, salesOrders } from '@utils/payloads';
import { markSeeded, publishMessages, runStamp, seededAlready } from '@utils/seed';

automatedOn('practice-test');

const RUN = runStamp('c6-10');
const SO = `${RUN}1SOTST`;
/** findSeededOrder (90 s) + stateWhen (60 s), plus sign-in and cleanup. */
const BUDGET = patience(90_000) + patience(60_000) + 30_000;

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO, confirmedQuantity: 0, createdDaysAgo: 20 }))]);
  markSeeded(RUN);
});

test('an unconfirmed order created 20 days ago is pending with PEND-CONF and PEND-OVERDUE', { tag: ['@case:6100', '@steps:1,2,3'] }, async ({ page, problems }) => {
  test.setTimeout(BUDGET);
  await openAuthenticatedApp(page);

  const order = await test.step('1 — find the seeded order in its pending state', async () => {
    const found = await openOrderWhen(
      page,
      { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: SO },
      (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF', 'PEND-OVERDUE')(s.alerts),
      `${SO} is not pending with PEND-CONF and PEND-OVERDUE yet`,
    );
    await attachStepShot(page, 1, 'seeded order found pending');
    return found;
  });

  try {
    await test.step('2 — both alerts with their severity and wording', async () => {
      expectAlert(order.alerts, 'PEND-CONF', SO);
      expectAlert(order.alerts, 'PEND-OVERDUE', SO);
      await attachStepShot(page, 2, 'alerts tab');
    });

    await test.step('3 — nothing is confirmed yet', async () => {
      await openDetailsTab(page, 'Details');
      expect(await rowDetailValue(page, 'Confirmed Quantity'), `${SO} was seeded unconfirmed`).toBe('0');
      await attachStepShot(page, 3, 'details tab');
    });
  } finally {
    await restoreQuietly(order.restore, `the Sales Orders filter narrowed to ${SO}`);
  }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
