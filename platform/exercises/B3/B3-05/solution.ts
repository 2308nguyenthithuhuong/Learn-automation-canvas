import { expect, test } from '@fixtures';

test('add a Material Number rule through the typeahead', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Advanced filter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry');

  const property = rule.locator('.property-selector__typeahead input');
  await property.pressSequentially('Material');

  await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Material Number' }).click();

  await rule.locator('.rule-entry__comparison input').fill('1020');

  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
});
