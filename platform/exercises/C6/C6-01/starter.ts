import { expect, test } from '@fixtures';
import { salesOrder, type SalesOrderSpec } from '@utils/payloads';

/** An unconfirmed sales order: confirmedQuantity 0 on top of the kit defaults; overrides win. */
function unconfirmedOrder(salesOrderNumber: string, overrides: Partial<SalesOrderSpec> = {}): Record<string, unknown> {
  // TODO 1: set confirmedQuantity to 0 (the scenario default) BEFORE the overrides
  // TODO 2: spread the overrides in, then make sure salesOrderNumber is the one passed in
  return salesOrder({ salesOrderNumber });
}

test('defaults: an unremarkable order that is not confirmed yet', () => {
  expect(unconfirmedOrder('RUN1A2B31SOTST')).toMatchObject({
    salesOrderNumber: 'RUN1A2B31SOTST', material: '102099', quantity: 150,
    confirmedQuantity: 0, createdDaysAgo: 1,
  });
});

test('overrides: only what the scenario is about', () => {
  expect(unconfirmedOrder('RUN1A2B32SOTST', { quantity: 320, createdDaysAgo: 20 })).toMatchObject({
    salesOrderNumber: 'RUN1A2B32SOTST', quantity: 320, confirmedQuantity: 0, createdDaysAgo: 20, material: '102099',
  });
});

test('an explicit override still wins over the scenario default', () => {
  expect(unconfirmedOrder('RUN1A2B33SOTST', { confirmedQuantity: 50 })).toMatchObject({ confirmedQuantity: 50 });
});
