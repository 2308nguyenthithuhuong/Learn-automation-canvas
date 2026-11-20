import { expect, test } from '@fixtures';

test('double-click, right-click and hover on the dashboard', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('tr.row');

  await rows.filter({ hasText: 'SO-10002' }).dblclick();
  await expect(page.locator('#row-detail')).toHaveText('Opened SO-10002');

  await rows.filter({ hasText: 'PO-20001' }).click({ button: 'right' });
  await page.getByRole('link', { name: 'Show Actions' }).click();

  const archive = page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: /^\s*Sales Orders Archive\s*$/ }),
  });
  await archive.getByRole('button', { name: 'Advanced filter' }).hover();
  await expect(page.getByRole('tooltip')).toHaveText('Advanced filter for Sales Orders Archive');
});
