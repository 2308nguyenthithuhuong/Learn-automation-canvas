import { expect, test } from '@playwright/test';
import { expectAlert, expectNoAlert, type RowAlert } from '@work';

const alerts: RowAlert[] = [
  { code: 'PENDING', level: 'Medium', message: 'Requested date is in the past' },
  { code: 'OVERDUE', level: 'Medium', message: 'Order has no responsible' },
];

test('a correct alert passes', () => {
  expectAlert(alerts, 'PENDING', 'SO-1001');
  expectNoAlert(alerts, 'LATE', 'SO-1001');
});

test('a wrong level fails with a clear message', () => {
  expect(() => expectAlert(alerts, 'OVERDUE', 'SO-1001')).toThrow(/SO-1001.*OVERDUE.*level/);
});
