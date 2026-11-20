import { expect, test } from '@fixtures';

test('filter on two plants', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Advanced filter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry');

  await rule.locator('.property-selector__typeahead input').pressSequentially('Plant');
  await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Plant' }).click();

  // TODO 1: tick A301 and A310 with check()

  // TODO 2: expect both to be checked

  // TODO 3: expect the counter (.select-all) to read "Select All (2/4)"

  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
});
