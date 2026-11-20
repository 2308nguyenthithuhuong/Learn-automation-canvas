import { expect, test } from '@fixtures';

test('review and submit the order', async ({ page }) => {
  await page.goto('/');
  const detailsTab = page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Details$/ });
  const reviewed = page.getByRole('checkbox', { name: 'Reviewed' });
  const submit = page.getByRole('button', { name: 'Submit' });
  const reference = page.getByRole('textbox', { name: 'Customer reference' });

  // TODO 1: this fails — compare Expected and Received in the log, then use a regex
  await expect(detailsTab).toHaveClass('selected');

  // TODO 2: Submit starts disabled

  // TODO 3: tick Reviewed, expect it checked and Submit enabled

  // TODO 4: the reference input holds PO-7781

  // TODO 5: the hidden Incoterms row is still attached

  // TODO 6: submit and expect "Submitted"
});
