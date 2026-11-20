import { expect, test } from '@fixtures';

test('sign in and save a two-rule filter', async ({ page }) => {
  await page.goto('/');

  await test.step('sign in', async () => {
    // TODO: username "learner" -> Next -> password "practice@123" -> Login
  });

  const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });

  await test.step('open the Advanced Filter', async () => {
    // TODO: wait for the "Sales order filter" heading, then click the "Advanced filter" funnel
  });

  await test.step('rule 1: Material Number Contains 1020', async () => {
    // TODO: Add Rule, type the property key by key, pick "Material Number", fill the value
  });

  await test.step('rule 2: Plant Is A301, C100', async () => {
    // TODO: Add Rule, pick "Plant", tick A301 and C100
  });

  await test.step('save', async () => {
    // TODO: click Save, expect the dialog to close and the summary text
  });
});
