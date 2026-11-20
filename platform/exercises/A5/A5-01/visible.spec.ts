import { expect, test } from '@playwright/test';
import { exactTitle, openOrders, orderSuffix, salesOrderNumber, totalQuantity } from '@work';

test('the five functions still work', () => {
  expect(salesOrderNumber('RUN7Q', 1)).toBe('RUN7Q1SOTST');
  expect(orderSuffix('purchase')).toBe('PO');
  expect(totalQuantity([{ quantity: 2 }, { quantity: 5 }])).toBe(7);
  expect(openOrders([{ id: 'SO-1', status: 'Open', quantity: 1 }, { id: 'SO-2', status: 'Closed', quantity: 1 }])).toHaveLength(1);
  expect(exactTitle('Sales Orders').test(' Sales Orders ')).toBe(true);
});
