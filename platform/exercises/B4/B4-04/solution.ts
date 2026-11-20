import { expect, test } from '@fixtures';

test('confirming the order clears alert CNF05', async ({ page }) => {
  await page.goto('/');
  const tab = (name: string) => page.locator('span.detail-tabs-area__tabs--title', { hasText: new RegExp(`^${name}$`) });
  const cnf05 = page.locator('.alert-card', { hasText: 'CNF05' });

  // Prove the alert is there first: a negative check on a wrong locator would pass anyway.
  await tab('Alerts').click();
  await expect(cnf05).toBeVisible();

  await tab('Details').click();
  await page.getByRole('checkbox', { name: 'Reviewed' }).check();
  await page.getByRole('button', { name: 'Submit' }).click();

  await tab('Alerts').click();
  // .not retries too: it waits until the recalculation has removed the card.
  await expect(cnf05).not.toBeVisible();
  await expect(page.locator('.noAlerts')).toHaveText('No alerts');
});
