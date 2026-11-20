import { expect, test } from '@fixtures';
import type { Locator } from '@playwright/test';

/** Fill `field` only when it can still be edited. */
async function fillIfEditable(field: Locator, value: string): Promise<void> {
  // TODO 1: ask isEditable(), print "username editable: <true|false>", and fill only when editable
  await field.fill(value);
}

test('sign in on the Quick Access page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#usernameInput').fill('learner');
  await page.getByRole('button', { name: 'Next' }).click();

  const quickAccess = page.getByRole('heading', { name: 'Quick Access Login' });
  await expect(quickAccess).toBeVisible();

  // TODO 2: only take the Quick Access branch when its heading isVisible()
  const username = page.locator('#ssoUsername');
  await fillIfEditable(username, 'learner');
  await expect(username).toHaveValue('learner');
  await expect(username).toBeDisabled();

  // TODO 3: fill the password and click "Sign On"
});
