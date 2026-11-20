import { expect, test } from '@fixtures';

test('list the visible Action_ buttons', async ({ page }) => {
  await page.goto('/');

  const actions = page.locator('[id^="Action_"]:visible');

  await expect(actions).toHaveCount(2);
  console.log(await actions.allInnerTexts());
});
