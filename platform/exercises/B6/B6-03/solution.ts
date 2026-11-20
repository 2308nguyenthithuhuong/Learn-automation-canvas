import { expect, test } from '@fixtures';

const NOTE = 'Check plant A301 stock';

// Once for the whole file: the note lives on the server, every test can see it.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/');
  await page.getByLabel('Note').fill(NOTE);
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.locator('#notes li', { hasText: NOTE })).toBeVisible();
  await page.close();
});

// Before every test: a fresh page on the noisy page.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
});

test.afterEach(async ({}, testInfo) => {
  console.log(`finished: ${testInfo.title} → ${testInfo.status}`);
});

test('the prepared note is listed', async ({ page }) => {
  await expect(page.locator('#notes li', { hasText: NOTE })).toBeVisible();
});

test('the note is listed exactly once', async ({ page }) => {
  await expect(page.locator('#notes li')).toHaveCount(1);
  await expect(page.locator('#notes li')).toHaveText(NOTE);
});
