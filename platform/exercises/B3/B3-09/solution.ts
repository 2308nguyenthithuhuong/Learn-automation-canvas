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

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await funnel.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.rule-entry')).toHaveCount(0);

  await addPlantRule(dialog);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
});
