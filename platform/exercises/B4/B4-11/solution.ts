import type { Locator } from '@playwright/test';
import { expect, test } from '@fixtures';

/** Assert that exactly one alert card carries `code`, with the given severity. */
async function expectAlert(alerts: Locator, code: string, severity: string): Promise<void> {
  const card = alerts.filter({ has: alerts.page().locator('.alert-card__code', { hasText: new RegExp(`^${code}$`) }) });
  await expect(card, `alert ${code} is not raised on the order (or raised twice)`).toHaveCount(1);
  await expect(card.locator('.alert-card__severity'), `alert ${code} has the wrong severity`).toHaveText(severity);
}

test('order SO-10042: details and alerts', async ({ page }) => {
  await page.goto('/');
  const tab = (name: string) => page.locator('span.detail-tabs-area__tabs--title', { hasText: new RegExp(`^${name}$`) });
  const field = (label: string) =>
    page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');
  const alerts = page.locator('.alert-card');

  // Precondition: everything below is about this order.
  await expect(page.locator('.details-panel__header > span'), 'the panel opened on another order').toHaveText('SO-10042');
  await expect(field('Plant'), 'the order is fulfilled from the wrong plant').toHaveText('A310');
  await expect.soft(field('Quantity'), 'the ordered quantity changed').toHaveText('250');

  await tab('Alerts').click();
  await expect(tab('Alerts'), 'clicking Alerts did not open the tab').toHaveClass(/selected/);
  await expect(alerts, 'the order should carry exactly two alerts').toHaveCount(2);
  await expectAlert(alerts, 'LATE01', 'High');
  await expectAlert(alerts, 'BLK07', 'High');
  await expect(alerts.filter({ hasText: 'CNF05' }), 'a confirmed order must not carry CNF05').toHaveCount(0);
});
