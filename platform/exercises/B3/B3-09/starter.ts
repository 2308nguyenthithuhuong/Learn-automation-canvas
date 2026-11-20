import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';

/** Add a "Plant" rule with B200 ticked to the open Advanced Filter dialog. */
async function addPlantRule(dialog: Locator): Promise<void> {
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry').last();
  await rule.locator('.property-selector__typeahead input').pressSequentially('Plant');
  await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Plant' }).click();
  await rule.getByRole('checkbox', { name: 'B200' }).check();
}

test('Escape closes the filter and drops the unsaved rule', async ({ page }) => {
  await page.goto('/');
  const funnel = page.getByRole('button', { name: 'Advanced filter' });
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });

  await funnel.click();
  await addPlantRule(dialog);

  // TODO 1: press Escape and expect the dialog to be hidden

  // TODO 2: open the funnel again and expect no .rule-entry at all

  // TODO 3: add the Plant rule again and Save
});
