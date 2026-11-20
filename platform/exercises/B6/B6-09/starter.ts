import { expect, test } from '@fixtures';

// TODO 1: wrap everything below in   test.describe.serial('notes prepared by a setup step', () => { ... });
// TODO 2: the setup must run FIRST: move it above the two tests that need it.

// Filled in by the setup test, read by the tests after it.
let note = '';

test('the shared note is listed', async ({ page }) => {
  expect(note, 'the setup step has not run yet').not.toBe('');
  await page.goto('/');
  await expect(page.locator('#notes li', { hasText: note })).toBeVisible();
});

test('the shared note is listed once', async ({ page }) => {
  expect(note, 'the setup step has not run yet').not.toBe('');
  await page.goto('/');
  await expect(page.locator('#notes li')).toHaveText([note]);
});

test('setup: add the shared note', async ({ page }) => {
  note = `Shared note ${Date.now()}`;
  await page.goto('/');
  await page.getByLabel('Note').fill(note);
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.locator('#notes li', { hasText: note })).toBeVisible();
});
