import { expect, test } from '@fixtures';

test('use the funnel and pagination inside the archive widget', async ({ page }) => {
  await page.goto('/');

  // TODO 1: the widget whose title is exactly "Sales Orders Archive" (by name, not by position)
  const archive = page.locator('app-widget-container');

  // TODO 2: expect the pagination line INSIDE archive to read "Row 1 - 5 out of 230"

  // TODO 3: click the funnel INSIDE archive
});
