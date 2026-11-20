import { expect, test } from '@fixtures';

test('the panel fields match the order sheet', async ({ page }) => {
  await page.goto('/');
  const field = (label: string) =>
    page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');

  // Precondition: the panel shows the right order. Keep this a normal expect.
  await expect(page.locator('.details-panel__header > span')).toHaveText('SO-10042');

  // TODO 1: these stop at the first mismatch — turn them into expect.soft
  // TODO 2: two expected values were typed wrong; fix them from the order sheet
  await expect(field('Material Number')).toHaveText('102047');
  await expect(field('Plant')).toHaveText('A301');
  await expect(field('Quantity')).toHaveText('250');
  await expect(field('Active Stage')).toHaveText('In Production');
  await expect(field('Requested Date')).toHaveText('2026-12-04');
  await expect(field('Confirmed Date')).toHaveText('2026-12-05');
});
