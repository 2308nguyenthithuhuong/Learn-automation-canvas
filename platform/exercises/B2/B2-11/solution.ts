import { expect, test } from '@fixtures';
import type { Locator, Page } from '@playwright/test';

const EXPECTED = [
  { title: 'Sales Orders', pagination: 'Row 1 - 5 out of 12' },
  { title: 'Sales Orders Archive', pagination: 'Row 1 - 5 out of 230' },
  { title: 'Purchase Orders', pagination: 'Row 1 - 4 out of 8' },
];

function escapeForRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The dashboard widget whose header title is exactly `title`. */
function widgetByTitle(page: Page, title: string): Locator {
  const exactTitle = new RegExp(`^\\s*${escapeForRegex(title)}\\s*$`);
  return page.locator('app-widget-container').filter({
    has: page.locator('.widget-header__title').filter({ hasText: exactTitle }),
  });
}

test('every widget shows its title and pagination and opens its filter', async ({ page }) => {
  await page.goto('/');

  for (const { title, pagination } of EXPECTED) {
    const widget = widgetByTitle(page, title);
    await expect(widget.locator('.widget-header__title')).toHaveText(title);
    await expect(widget.locator('.pagination__info')).toHaveText(pagination);
    await widget.locator('.widget__filter-button').click();
  }
});
