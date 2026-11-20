import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { openGridRow, rowDetailValue, widget } from '@utils/grid';

test('read the customer and stage of SO-10004 from the details panel', async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');
  await openGridRow(page, grid, 3);

  // The canvas is pixels; the details panel is the only DOM that carries the row's values.
  const customer = await rowDetailValue(page, 'Customer');
  console.log(`SO-10004 customer: ${customer}`);
  expect(customer, 'no customer was read').not.toBe('');

  expect(await rowDetailValue(page, 'Active Stage'), 'SO-10004 stage').toBe('In Transit');
});
