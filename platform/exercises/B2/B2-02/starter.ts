import { expect, test } from '@fixtures';

test('list the visible Action_ buttons', async ({ page }) => {
  await page.goto('/');

  // TODO 1: every element whose id starts with "Action_" AND that is visible
  const actions = page.locator('button');

  await expect(actions).toHaveCount(2);
  console.log(await actions.allInnerTexts());
});
