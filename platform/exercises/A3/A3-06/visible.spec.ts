import { expect, test } from '@playwright/test';
import { ownerName, quantityOf, totalRowCount } from '@work';

test('totalRowCount reads the total', () => {
  expect(totalRowCount('Showing 1 to 25 out of 132')).toBe(132);
  expect(totalRowCount('No rows')).toBe(0);
});

test('ownerName with and without an owner', () => {
  expect(ownerName({ number: 'RUN7Q1SOTST', owner: { name: 'planner.qa' } })).toBe('planner.qa');
  expect(ownerName({ number: 'RUN7Q2SOTST' })).toBe('Unassigned');
});

test('quantityOf keeps 0', () => {
  expect(quantityOf({ number: 'RUN7Q1SOTST', quantity: 12 })).toBe(12);
  expect(quantityOf({ number: 'RUN7Q2SOTST', quantity: 0 })).toBe(0);
});
