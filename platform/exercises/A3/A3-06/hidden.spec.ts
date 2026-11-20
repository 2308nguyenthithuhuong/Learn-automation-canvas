import { expect, test } from '@playwright/test';
import { ownerName, quantityOf, totalRowCount } from '@work';

const infos: [string | undefined, number][] = [
  ['Showing 26 to 50 out of 4096 rows', 4096],
  ['out of 7', 7],
  ['', 0],
  [undefined, 0],
  ['Showing 0 rows out of', 0],
];

for (const [info, expected] of infos) {
  test(`totalRowCount(${JSON.stringify(info)})`, () => {
    expect(totalRowCount(info)).toBe(expected);
  });
}

test('ownerName edge cases', () => {
  expect(ownerName({ number: 'A', owner: {} })).toBe('Unassigned');
  expect(ownerName({ number: 'B', owner: { name: '' } })).toBe('');
  expect(ownerName({ number: 'C', owner: { name: 'buyer.eu' } })).toBe('buyer.eu');
});

test('quantityOf null, missing and values', () => {
  expect(quantityOf({ number: 'A', quantity: null })).toBe(1);
  expect(quantityOf({ number: 'B' })).toBe(1);
  expect(quantityOf({ number: 'C', quantity: 0 })).toBe(0);
  expect(quantityOf({ number: 'D', quantity: 480 })).toBe(480);
});
