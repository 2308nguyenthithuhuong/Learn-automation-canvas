/**
 * TC-9300 — An order's panel shows its alerts and its key.
 * Rule: the details panel names the opened row; its Details tab carries the same Sales Order Number.
 * Out of scope: the alert rules themselves.
 * Step ids (display order): 4, 8, 6, 9.
 */
import { attachStepShot, automatedOn, expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { detailsPanelSubject, openDashboardGrid, openDetailsTab, openFirstRow, readRowAlerts, rowDetailValue } from '@utils/grid';

automatedOn('practice-test');

// TODO 1: the tags must carry the case id and the REAL step ids, in display order
test('an order panel shows its alerts and its key', { tag: ['@case:9300', '@steps:1,2,3,4'] }, async ({ page }) => {
  const grid = await test.step('step 1 — open Sales Orders', async () => {
    await openAuthenticatedApp(page);
    const found = await openDashboardGrid(page, 'keep', 'Sales Orders');
    await attachStepShot(page, 1, 'sales orders dashboard');
    return found;
  });

  // TODO 2: number every step and every attachStepShot by its id (4, 8, 6, 9), not 1..4
  await test.step('step 2 — open the first row', async () => {
    await openFirstRow(page, grid);
    await expect(detailsPanelSubject(page), 'the panel never named the opened row').toHaveText(/^SO-/);
    await attachStepShot(page, 2, 'first row opened');
  });

  await test.step('step 3 — the Alerts tab', async () => {
    await openDetailsTab(page, 'Alerts');
    const alerts = await readRowAlerts(page);
    expect(Array.isArray(alerts), 'the Alerts tab could not be read').toBe(true);
    await attachStepShot(page, 3, 'alerts tab');
  });

  await test.step('step 4 — the Details tab names the same order', async () => {
    await openDetailsTab(page, 'Details');
    const subject = ((await detailsPanelSubject(page).textContent()) ?? '').trim();
    expect(await rowDetailValue(page, 'Sales Order Number'), 'the Details tab belongs to another order than the panel header').toBe(subject);
    await attachStepShot(page, 4, 'details tab');
  });
});
