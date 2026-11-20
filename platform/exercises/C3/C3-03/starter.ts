import { attachStepShot, expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanel, expandRowDetailSections, openGridRow, rowDetailValue, widget } from '@utils/grid';

test('read values that sit in collapsed sections of the panel', async ({ page }) => {
  await openAuthenticatedApp(page);
  await openGridRow(page, widget(page, 'SO'), 3);

  await test.step('Step 1: the supply and the prioritization of SO-10004', async () => {
    // TODO 1: these fields sit in COLLAPSED sections — read them with rowDetailValue instead
    await expect(detailsPanel(page).getByText('PO-20004')).toBeVisible();
    await expect(detailsPanel(page).getByText('Tender')).toBeVisible();
    // then log `linked: <po>, reason: <reason>`

    // TODO 2: expand every section (only for the evidence), then attachStepShot(page, 1, ...)
  });
  void [attachStepShot, expandRowDetailSections, rowDetailValue];
});
