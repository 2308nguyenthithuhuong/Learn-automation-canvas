import { patience } from '@env';
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';
import { dashboardPicker } from '@utils/dashboard';
import { detailsPanelSubject, openFirstRow, widget } from '@utils/grid';
import { Role, switchRole } from '@utils/role';

// TODO 1: declare the environment this spec is automated for

test('a read-only user lands on Sales Orders and opens the first order', async ({ page, problems }) => {
  const grid = widget(page, 'Sales Order Items');

  // TODO 2: open the app signed in
  // TODO 3: switch to the read-only role, keep the previous role

  // TODO 4: try {
  //   Step 1: the default dashboard is Sales Orders — picker label, grid canvas visible, attachStepShot(page, 1, ...)
  //   Step 2: the first order opens — openFirstRow, panel header SO-10001, attachStepShot(page, 2, ...)
  // } finally { restore the previous role with restoreQuietly }

  // TODO 5: the three significant(problems.*) checks

  void [patience, attachStepShot, automatedOn, expect, restoreQuietly, significant, openAuthenticatedApp, dashboardPicker, detailsPanelSubject, openFirstRow, Role, switchRole, grid, problems];
});
