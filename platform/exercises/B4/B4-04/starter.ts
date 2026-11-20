import { expect, test } from '@fixtures';

test('confirming the order clears alert CNF05', async ({ page }) => {
  await page.goto('/');
  const tab = (name: string) => page.locator('span.detail-tabs-area__tabs--title', { hasText: new RegExp(`^${name}$`) });
  const cnf05 = page.locator('.alert-card', { hasText: 'CNF05' });

  // TODO 1: open Alerts and prove CNF05 is there

  // TODO 2: back on Details, tick Reviewed and Submit

  // TODO 3: open Alerts again — CNF05 must be gone (use .not)

  // TODO 4: the empty state says "No alerts"
});
