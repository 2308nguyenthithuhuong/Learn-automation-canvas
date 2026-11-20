import { expect, test } from '@playwright/test';
import { canApprove, Role, roleFromLabel } from '@work';

test('the planner role', () => {
  expect(Role.Planner).toBe('Supply Planner');
  expect(roleFromLabel('Supply Planner')).toBe(Role.Planner);
  expect(canApprove(Role.Planner)).toBe(false);
});

test('the approver may approve', () => {
  expect(canApprove(Role.Approver)).toBe(true);
});
