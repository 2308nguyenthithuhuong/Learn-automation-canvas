import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';

/** Fill `field` only when it can still be edited. */
async function fillIfEditable(field: Locator, value: string): Promise<void> {
  const editable = await field.isEditable();
  console.log(`username editable: ${editable}`);
  if (editable) await field.fill(value);
}

test('sign in on the Quick Access page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#usernameInput').fill('learner');
  await page.getByRole('button', { name: 'Next' }).click();

  const quickAccess = page.getByRole('heading', { name: 'Quick Access Login' });
  await expect(quickAccess).toBeVisible();

  if (await quickAccess.isVisible()) {
    const username = page.locator('#ssoUsername');
    await fillIfEditable(username, 'learner');
    await expect(username).toHaveValue('learner');
    await expect(username).toBeDisabled();

    await page.locator('#ssoPassword').fill('practice@123');
    await page.getByRole('button', { name: 'Sign On' }).click();
  }

  await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
});
