import { expect, test } from '@fixtures';

test('the panel fields match the order sheet', async ({ page }) => {
  await page.goto('/');
  const field = (label: string) =>
    page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');

  // Precondition: the panel shows the right order. Keep this a normal expect.
  await expect(page.locator('.details-panel__header > span')).toHaveText('SO-10042');

  // Independent fields: record every mismatch, report them all at the end.
  await expect.soft(field('Material Number')).toHaveText('102047');
  await expect.soft(field('Plant')).toHaveText('A310');
  await expect.soft(field('Quantity')).toHaveText('250');
  await expect.soft(field('Active Stage')).toHaveText('In Production');
  await expect.soft(field('Requested Date')).toHaveText('2026-12-04');
  await expect.soft(field('Confirmed Date')).toHaveText('2026-12-06');
});
