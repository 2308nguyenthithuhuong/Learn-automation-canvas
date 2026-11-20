import { expect, test } from '@fixtures';

test('add a Material Number rule through the typeahead', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Advanced filter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry');

  // TODO 1: type "Material" into the property typeahead KEY BY KEY so its options open
  const property = rule.locator('.property-selector__typeahead input');

  // TODO 2: click the option "Material Number"

  // TODO 3: fill the value "1020" (keep the default operator "Contains")

  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
});
