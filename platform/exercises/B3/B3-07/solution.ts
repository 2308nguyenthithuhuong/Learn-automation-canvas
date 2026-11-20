import { expect, test } from '@fixtures';

test('filter on two plants', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Advanced filter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry');

  await rule.locator('.property-selector__typeahead input').pressSequentially('Plant');
  await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Plant' }).click();

  const a301 = rule.getByRole('checkbox', { name: 'A301' });
  const a310 = rule.getByRole('checkbox', { name: 'A310' });
  await a301.check();
  await a310.check();

  await expect(a301).toBeChecked();
  await expect(a310).toBeChecked();

  await expect(rule.locator('.select-all')).toHaveText('Select All (2/4)');

  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
});
