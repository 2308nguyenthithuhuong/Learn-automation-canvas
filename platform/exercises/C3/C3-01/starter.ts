import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openGridRow, rowDetailValue, widget } from '@utils/grid';

test('read the customer and stage of SO-10004 from the details panel', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');
  await openGridRow(page, grid, 3);

  // TODO 1: the canvas holds pixels, not text — read 'Customer' with rowDetailValue instead
  const customer = (await grid.locator('canvas').textContent()) ?? '';
  console.log(`SO-10004 customer: ${customer}`);
  expect(customer, 'no customer was read').not.toBe('');

  // TODO 2: expect the 'Active Stage' of the order to be 'In Transit'
  void rowDetailValue;
});
