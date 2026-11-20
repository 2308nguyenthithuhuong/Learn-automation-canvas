import { expect, test } from '@fixtures';

test('open SO-20002 and keep a screenshot as evidence', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('#noisy-orders tbody tr', { hasText: 'SO-20002' });
  await row.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText('SO-20002');

  // TODO 1: a file path inside this test's own folder:   const file = test.info().outputPath('...png');
  // TODO 2: take a screenshot into that file:            await page.screenshot({ path: file });
  // TODO 3: attach it, named exactly 'step-3 — panel opened' (an em dash —, with spaces around it):
  //         await test.info().attach('...', { path: file, contentType: 'image/png' });
});
