import { expect, test } from '@fixtures';

test('review and submit the order', async ({ page }) => {
  await page.goto('/');
  const detailsTab = page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Details$/ });
  const reviewed = page.getByRole('checkbox', { name: 'Reviewed' });
  const submit = page.getByRole('button', { name: 'Submit' });
  const reference = page.getByRole('textbox', { name: 'Customer reference' });

  // A string must equal the whole class attribute; a regex only has to match part of it.
  await expect(detailsTab).toHaveClass(/selected/);

  await expect(submit).toBeDisabled();
  await reviewed.check();
  await expect(reviewed).toBeChecked();
  await expect(submit).toBeEnabled();

  await expect(reference).toHaveValue('PO-7781');

  // Logistics is collapsed: the row is hidden but still in the DOM.
  await expect(page.locator('tr:has(th:text-is("Incoterms"))')).toBeAttached();

  await submit.click();
  await expect(page.locator('.details-review__result')).toHaveText('Submitted');
});
