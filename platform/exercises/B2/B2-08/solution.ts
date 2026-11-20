import { expect, test } from '@fixtures';

test('use the funnel and pagination inside the archive widget', async ({ page }) => {
  await page.goto('/');

  const archive = page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: /^\s*Sales Orders Archive\s*$/ }),
  });

  await expect(archive.locator('.pagination__info')).toHaveText('Row 1 - 5 out of 230');

  await archive.getByRole('button', { name: 'Advanced filter' }).click();
});
