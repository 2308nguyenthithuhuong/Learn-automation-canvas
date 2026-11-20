import { expect, test } from '@fixtures';

test('read the page title inside the browser', async ({ page }) => {
  const expectedTitle = 'Mini Ops — Live feed';
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Live feed' })).toBeVisible();

  // This line fails at runtime. Read the error, then fix it.
  const sameTitle = await page.evaluate(() => document.title === expectedTitle);
  expect(sameTitle).toBe(true);

  // TODO 1: read document.title in the browser into `title`
  // TODO 2: console.log(`title: ${title}`) and compare it with expectedTitle here, in Node
});
