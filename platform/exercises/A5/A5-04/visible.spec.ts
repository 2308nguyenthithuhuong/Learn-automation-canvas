import { expect, test } from '@playwright/test';
import { countByStatus, rowDetailValues, salesOrderSpec } from '@work';

test('a spec with only the quantity given', () => {
  expect(salesOrderSpec({ quantity: 5 })).toEqual({ material: 'MAT-100', quantity: 5, country: 'NL', requestedDate: '2030-01-15' });
});

test('details panel pairs become a record', async () => {
  const values = await rowDetailValues(async () => [[' Order ', 'SO-1001'], ['Status', ' Open ']]);
  expect(values).toEqual({ Order: 'SO-1001', Status: 'Open' });
});

test('count statuses', () => {
  expect(countByStatus(['Open', 'Closed', 'Open'])).toEqual({ Open: 2, Closed: 1 });
});
