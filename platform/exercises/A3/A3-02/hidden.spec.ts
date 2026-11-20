import { expect, test } from '@playwright/test';
import { bySeverity, findAlert, onlyCodes, type Alert } from '@work';

const alerts: Alert[] = [
  { code: 'PEND-OVERDUE', severity: 'High', message: 'Confirmation overdue' },
  { code: 'QTY-SHORT', severity: 'Medium', message: 'Confirmed quantity is short' },
  { code: 'LATE', severity: 'High', message: 'Late by 3 days' },
  { code: 'LATE', severity: 'High', message: 'Late by 9 days' },
  { code: 'NO-ETA', severity: 'Medium', message: 'No arrival date' },
];
const codes = (list: Alert[]) => list.map((a) => a.code);

test('bySeverity on another list', () => {
  expect(codes(bySeverity(alerts, 'High'))).toEqual(['PEND-OVERDUE', 'LATE', 'LATE']);
  expect(codes(bySeverity(alerts, 'Medium'))).toEqual(['QTY-SHORT', 'NO-ETA']);
  expect(bySeverity(alerts, 'Low')).toEqual([]);
});

test('findAlert takes the first match only', () => {
  expect(findAlert(alerts, 'LATE')).toBe(alerts[2]);
  expect(findAlert(alerts, 'late')).toBeUndefined();
  expect(findAlert([], 'LATE')).toBeUndefined();
});

test('onlyCodes with other and empty code lists', () => {
  expect(codes(onlyCodes(alerts, ['NO-ETA', 'LATE']))).toEqual(['LATE', 'LATE', 'NO-ETA']);
  expect(onlyCodes(alerts, [])).toEqual([]);
  expect(alerts.length).toBe(5);
});
