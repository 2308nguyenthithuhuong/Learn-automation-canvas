import { expect, test } from '@fixtures';

test('the home screen has its title and URL once the app has booted', async ({ page }) => {
  await page.goto('/');

  // TODO 1: this reads the title once, while the app still says 'Loading…'.
  //         Replace it with a web-first assertion: await expect(page).toHaveTitle(...)
  expect(await page.title()).toBe('Mini Ops — Home');

  // TODO 2: check that the URL ends with /home: await expect(page).toHaveURL(...)
});
