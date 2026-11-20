import { expect, test } from '@fixtures';
import { apiGet, openAuthenticatedApp } from '@utils/app';
import { purchaseOrder, purchaseOrders, salesOrder, salesOrders } from '@utils/payloads';
import { publishMessages, runStamp } from '@utils/seed';

/** `${RUN}<index><SO|PO>TST`: unique per run, stable within it (a restarted worker finds its orders again). */
function orderNumber(index: number, kind: 'SO' | 'PO'): string {
  // TODO 1: use runStamp('c6-04') as the prefix instead of a random one
  const run = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${run}${index}${kind}TST`;
}

test('order numbers follow the run-stamp convention', () => {
  const so = orderNumber(1, 'SO');
  expect(so, 'run stamp (8 upper-case characters) + index + SOTST').toMatch(/^[0-9A-Z]{8}1SOTST$/);
  expect(orderNumber(1, 'SO'), 'the same order must get the same number when asked again').toBe(so);
  expect(orderNumber(2, 'PO').slice(0, 8), 'every order of a run shares the run stamp').toBe(so.slice(0, 8));
  expect(orderNumber(12, 'PO')).toMatch(/^[0-9A-Z]{8}12POTST$/);
});

test('both orders of the run reach the app', async ({ page }) => {
  const so = orderNumber(1, 'SO');
  const po = orderNumber(1, 'PO');
  await openAuthenticatedApp(page);
  // TODO 2: publish the purchase order and the sales order (one pair per topic)
  // TODO 3: wait until ops/orders/so-<so> and ops/orders/po-<po> both answer 200
  console.log(`[seed] would publish ${po} and ${so}`);
});
