import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';

/** Add a rule and pick its property through the typeahead; returns the new rule row. */
async function addRule(dialog: Locator, typed: string, property: string): Promise<Locator> {
  await dialog.getByRole('button', { name: 'Add Rule' }).click();
  const rule = dialog.locator('.rule-entry').last();
  await rule.locator('.property-selector__typeahead input').pressSequentially(typed);
  await rule
    .locator('.typeahead-single__options--item__label')
    .filter({ hasText: new RegExp(`^${property}$`) })
    .click();
  return rule;
}

test('sign in and save a two-rule filter', async ({ page }) => {
  await page.goto('/');

  await test.step('sign in', async () => {
    await page.locator('#usernameInput').fill('learner');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.locator('#passwordInput').fill('practice@123');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
  });

  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });

  await test.step('open the Advanced Filter', async () => {
    await expect(page.getByRole('heading', { name: 'Sales order filter' })).toBeVisible();
    await page.getByRole('button', { name: 'Advanced filter' }).click();
    await expect(dialog).toBeVisible();
  });

  await test.step('rule 1: Material Number Contains 1020', async () => {
    const rule = await addRule(dialog, 'Material', 'Material Number');
    await rule.locator('.rule-entry__comparison input').fill('1020');
  });

  await test.step('rule 2: Plant Is A301, C100', async () => {
    const rule = await addRule(dialog, 'Plant', 'Plant');
    for (const plant of ['A301', 'C100']) {
      const box = rule.getByRole('checkbox', { name: plant });
      await box.check();
      await expect(box).toBeChecked();
    }
    await expect(rule.locator('.select-all')).toHaveText('Select All (2/4)');
  });

  await test.step('save', async () => {
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('.filter-summary')).toHaveText(
      '2 rules: Material Number Contains 1020; Plant Is A301, C100',
    );
  });
});
