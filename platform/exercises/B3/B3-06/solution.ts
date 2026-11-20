import { expect, test } from '@fixtures';

test('filter on one sales order number', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Advanced filter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry');

  // The typeahead opens on key events; fill() sends none, so type key by key.
  const property = rule.locator('.property-selector__typeahead input');
  await property.pressSequentially('Sales');
  await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Sales Order Number' }).click();

  await rule.locator('button.dropdown-toggle').click();
  await rule.locator('.dropdown-item').filter({ hasText: /^Is$/ }).click();
  await rule.locator('.rule-entry__comparison input').fill('SO-10003');

  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.filter-summary')).toHaveText('1 rule: Sales Order Number Is SO-10003');
});
