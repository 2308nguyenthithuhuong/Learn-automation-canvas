/**
 * TC-9100 — A sales order is linked to its purchase order automatically; alerts and stage follow.
 * Rule: TODO
 * Out of scope: TODO
 */
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import { purchaseOrder, purchaseOrders, quantity, salesOrder, salesOrders } from '@utils/payloads';
import { markSeeded, publishMessages, runStamp, seededAlready } from '@utils/seed';

automatedOn('practice-test');

const RUN = runStamp('c8-01');
const SO = `${RUN}1SOTST`;
const PO = `${RUN}1POTST`;
const MATERIAL = '102055';

test.beforeAll(async () => {
  // TODO: skip when seededAlready(RUN); publish the purchase order and the sales order (same material,
  //       same quantity()); then markSeeded(RUN)
});

test('the sales order is linked, goes In Transit, and stays unlinked after a manual unlink', { tag: ['@case:9100'] }, async ({ page, problems }) => {
  // TODO: test.setTimeout(...) — the sum of every wait below plus sign-in, the action and cleanup
  // TODO: const feed = captureFeedRows(page);   (before the app opens)
  await openAuthenticatedApp(page);

  // try {
  //   TODO step 1 — find the seeded sales order on Sales Orders                       → attachStepShot(page, 1, ...)
  //   TODO step 2 — Order Confirmed, Linked Purchase Order empty, NO-SUPPLY            → attachStepShot(page, 2, ...)
  //   TODO step 3 — wait for the automatic link; NO-SUPPLY goes away                   → attachStepShot(page, 3, ...)
  //   TODO step 4 — add the Linked Purchase Order column; seed the goods issue;
  //                 the feed shows In Transit + the purchase order                      → attachStepShot(page, 4, ...)
  //   TODO step 5 — row actions → Unlink purchase order (Reason 'Wrong link'); toast    → attachStepShot(page, 5, ...)
  //   TODO step 6 — unlinked, NO-SUPPLY back, holdsFor: not re-linked                  → attachStepShot(page, 6, ...)
  // } finally {
  //   TODO: remove the added column and restore the filter, each with restoreQuietly
  // }
  // TODO step 7 — the shared filter and columns are back                               → attachStepShot(page, 7, ...)

  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
