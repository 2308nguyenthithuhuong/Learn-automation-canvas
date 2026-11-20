import { patience } from '@env';
import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { widget } from '@utils/grid';
import { Role, currentRole, switchRole } from '@utils/role';

test('a planner sees the SO grid of the default dashboard', async ({ page }) => {
  await openAuthenticatedApp(page);

  // TODO 1: use the Role enum instead of a hand-typed string
  const previous = await switchRole(page, 'Planner');

  // TODO 2: read currentRole(page), log `acting as <role>`, expect it to be Role.Planner

  // TODO 3: the wait below is a long one — give it its budget through patience(...)
  await expect(widget(page, 'SO').locator('canvas')).toBeVisible({ timeout: 30_000 });

  await switchRole(page, previous);
  void Role; void currentRole; void patience;
});
