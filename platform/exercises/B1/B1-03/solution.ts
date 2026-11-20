import { expect, test } from '@fixtures';

test('the home screen has its title and URL once the app has booted', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Mini Ops — Home');
  await expect(page).toHaveURL(/\/home$/);
});
