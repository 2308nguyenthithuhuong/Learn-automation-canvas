import { expect, test } from '@fixtures';

const NOTE = 'Check plant A301 stock';

// TODO 1: the note must be created ONCE for the whole file, not before every test.
//         Move the "add note" part into   test.beforeAll(async ({ browser }) => { ... })
//         There is no `page` fixture in beforeAll: open one with browser.newPage() and close it at the end.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Note').fill(NOTE);
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.locator('#notes li', { hasText: NOTE }).first()).toBeVisible();
  // TODO 2: keep only "open the page" here (goto + wait for the heading 'Noisy page').
});

// TODO 3: test.afterEach(async ({}, testInfo) => ...) printing   finished: <testInfo.title> → <testInfo.status>

test('the prepared note is listed', async ({ page }) => {
  await expect(page.locator('#notes li', { hasText: NOTE })).toBeVisible();
});

test('the note is listed exactly once', async ({ page }) => {
  await expect(page.locator('#notes li')).toHaveCount(1);
  await expect(page.locator('#notes li')).toHaveText(NOTE);
});
