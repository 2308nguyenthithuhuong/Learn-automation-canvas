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

test.beforeAll(async () => {
  // TODO: skip when seededAlready(RUN); seed an UNCONFIRMED order created 20 days ago; then markSeeded(RUN)
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO }))]);
});

test('an unconfirmed order created 20 days ago is pending with PEND-CONF and PEND-OVERDUE', { tag: ['@case:6100', '@steps:1,2,3'] }, async ({ page, problems }) => {
  // TODO: test.setTimeout(...) above the sum of the waits inside
  await openAuthenticatedApp(page);

  // TODO step 1: openOrderWhen until Pending Confirmation + PEND-CONF + PEND-OVERDUE; attachStepShot(page, 1, ...)
  // try {
  //   TODO step 2: expectAlert for PEND-CONF and for PEND-OVERDUE; attachStepShot(page, 2, ...)
  //   TODO step 3: back to the Details tab; Confirmed Quantity is '0'; attachStepShot(page, 3, ...)
  // } finally {
  //   TODO: restoreQuietly(order.restore, '...')
  // }

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
