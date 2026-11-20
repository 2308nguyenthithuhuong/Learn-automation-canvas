import { expect, test } from '@fixtures';

test('open SO-20002 and keep a screenshot as evidence', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('#noisy-orders tbody tr', { hasText: 'SO-20002' });
  await row.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText('SO-20002');

  const file = test.info().outputPath('step-3-panel-opened.png');
  await page.screenshot({ path: file });
  await test.info().attach('step-3 — panel opened', { path: file, contentType: 'image/png' });
});
