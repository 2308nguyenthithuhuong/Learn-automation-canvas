import { attachStepShot, expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { expandRowDetailSections, openGridRow, rowDetailValue, widget } from '@utils/grid';

test('read values that sit in collapsed sections of the panel', async ({ page }) => {
  await openAuthenticatedApp(page);
  await openGridRow(page, widget(page, 'SO'), 3);

  await test.step('Step 1: the supply and the prioritization of SO-10004', async () => {
    // Collapsed sections are display:none, but their text is in the DOM: no need to open them to read.
    const linked = await rowDetailValue(page, 'Linked Purchase Order');
    const reason = await rowDetailValue(page, 'Prioritized Reason');
    console.log(`linked: ${linked}, reason: ${reason}`);
    expect(linked, 'SO-10004 should be linked to a purchase order').toMatch(/^PO-\d+$/);
    expect(reason, 'SO-10004 should be prioritized for a reason').not.toBe('');

    // Opened only so the screenshot shows what was read.
    await expandRowDetailSections(page);
    await attachStepShot(page, 1, 'all sections expanded');
  });
});
