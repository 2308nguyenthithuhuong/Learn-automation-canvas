// @starter-passes — this spec is complete: run it as it is and read the report.
import { expect, test } from '@fixtures';

test('the home screen welcomes the user', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});
