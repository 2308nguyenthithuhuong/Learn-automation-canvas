import { expect, test } from '@fixtures';

test('read the page title inside the browser', async ({ page }) => {
  const expectedTitle = 'Mini Ops — Live feed';
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Live feed' })).toBeVisible();

  // Read in the browser, compare in Node.
  const title = await page.evaluate(() => document.title);
  console.log(`title: ${title}`);
  expect(title).toBe(expectedTitle);
});
