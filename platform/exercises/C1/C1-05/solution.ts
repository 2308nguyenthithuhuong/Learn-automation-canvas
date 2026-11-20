import { patience } from '@env';
import { expect, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { widget } from '@utils/grid';
import { Role, currentRole, switchRole } from '@utils/role';

test('a planner sees the SO grid of the default dashboard', async ({ page }) => {
  await openAuthenticatedApp(page);

  const previous = await switchRole(page, Role.Planner);

  const role = await currentRole(page);
  console.log(`acting as ${role}`);
  expect(role, 'the session is not acting as a planner').toBe(Role.Planner);

  await expect(widget(page, 'SO').locator('canvas'), 'the SO grid never painted').toBeVisible({ timeout: patience(30_000) });

  await switchRole(page, previous);
});
