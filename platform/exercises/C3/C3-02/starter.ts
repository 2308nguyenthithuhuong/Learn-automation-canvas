import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';
import { openGridRow, rowDetailValues, widget } from '@utils/grid';

/** Every label → value pair of the open details panel, read in ONE pass. */
async function readPanelFields(page: Page): Promise<Record<string, string>> {
  const rows = page.locator('.details-panel tr');
  // TODO 1: wait until the panel has painted its rows (evaluateAll does not wait)
  // TODO 2: read every th/td pair in one evaluateAll, turn the pairs into an object
  void rows;
  return {};
}

test('read the whole panel of SO-10004 in one pass', async ({ page }) => {
  await openAuthenticatedApp(page);
  await openGridRow(page, widget(page, 'SO'), 3);

  const fields = await readPanelFields(page);
  console.log(`SO-10004 has ${Object.keys(fields).length} fields`);
  expect(fields['Quantity'], 'SO-10004 quantity').toBe('259');
  expect(fields, 'your reading differs from the framework helper').toEqual(await rowDetailValues(page));
});
