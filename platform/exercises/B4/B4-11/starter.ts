import type { Locator } from '@playwright/test';
import { expect, test } from '@fixtures';

/** Assert that exactly one alert card carries `code`, with the given severity. */
async function expectAlert(alerts: Locator, code: string, severity: string): Promise<void> {
  // TODO 1: find the card whose .alert-card__code is exactly `code`; expect one; check its severity
}

test('order SO-10042: details and alerts', async ({ page }) => {
  await page.goto('/');
  const tab = (name: string) => page.locator('span.detail-tabs-area__tabs--title', { hasText: new RegExp(`^${name}$`) });
  const field = (label: string) =>
    page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');
  const alerts = page.locator('.alert-card');

  // TODO 2: Details — header SO-10042, Plant A310, Quantity 250 (expect.soft); every expect with a message

  // TODO 3: open Alerts — the tab is selected, exactly 2 cards

  // TODO 4: expectAlert for LATE01 and BLK07 (both High), and no CNF05
  await tab('Alerts').click();
  await expectAlert(alerts, 'LATE01', 'High');
});
