import { expect, test } from '@fixtures';
import type { Page } from '@playwright/test';

/** Open the "Row actions" menu and tell which of its two states it shows. */
async function openRowActions(page: Page): Promise<'actions' | 'empty'> {
  await page.getByRole('button', { name: 'Row actions' }).click();
  const markPrioritized = page.locator('#Action_mark_prioritized');
  const noActions = page.getByRole('heading', { name: 'No available actions' });

  // TODO: the menu fills in a moment after it opens. Wait until EITHER state is visible
  //       (markPrioritized.or(noActions)) before asking which one it is.

  const state = (await markPrioritized.isVisible()) ? 'actions' : 'empty';
  console.log(`menu: ${state}`);
  return state;
}

test('the row actions menu offers actions', async ({ page }) => {
  await page.goto('/');
  expect(await openRowActions(page)).toBe('actions');
  await page.locator('#Action_mark_prioritized').click();
});

test('the row actions menu can be empty', async ({ page }) => {
  await page.goto('/?noActions=true');
  expect(await openRowActions(page)).toBe('empty');
});
