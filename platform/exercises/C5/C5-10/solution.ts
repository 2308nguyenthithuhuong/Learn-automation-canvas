import { automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { blockedRowActionLabels, openDashboardGrid, rowActionIds } from '@utils/grid';
import { Role, switchRole } from '@utils/role';

automatedOn('practice-test');

/** What each role may do on SO-10001 (pending, not prioritized, not linked). */
const EXPECTED: Record<Role, { ids: string[]; locked: string[] }> = {
  [Role.Super]: { ids: ['Action_mark_prioritized', 'Action_add_comment', 'Action_change_delivery_date'], locked: [] },
  [Role.Planner]: { ids: ['Action_mark_prioritized', 'Action_add_comment'], locked: ['Change requested date'] },
  [Role.ReadOnly]: { ids: [], locked: ['Mark as prioritized', 'Add comment', 'Change requested date'] },
};

test('the actions of SO-10001 per role', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  try {
    for (const role of [Role.Super, Role.Planner, Role.ReadOnly]) {
      await test.step(role, async () => {
        await switchRole(page, role);
        const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
        const ids = await rowActionIds(page, grid);
        const locked = await blockedRowActionLabels(page, grid);
        console.log(`${role}: ${ids.join(',')} | locked: ${locked.join(',')}`);
        expect(ids, `actions ${role} may run`).toEqual(EXPECTED[role].ids);
        expect(locked, `actions withheld from ${role}`).toEqual(EXPECTED[role].locked);
      });
    }
  } finally {
    await restoreQuietly(async () => { await switchRole(page, Role.Super); }, 'the Super Role');
  }
  expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
});
