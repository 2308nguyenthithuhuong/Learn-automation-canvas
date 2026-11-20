import { expect, test } from '@playwright/test';
import { describeAlerts, has, toRecord, type Alert, type Pair } from '@work';

const a = (code: string, severity: Alert['severity']): Alert => ({ code, severity, message: `${code} message` });

test('toRecord on another dump', () => {
  const dump: Pair[] = [
    ['\tShip-to\tCountry:', ' NL '],
    ['Owner :', 'buyer.eu'],
    ['Comment', '   '],
    ['   ', 'ignored'],
    [':', 'also ignored'],
    ['Requested Quantity', '250'],
    ['Owner', 'planner.qa'],
  ];
  expect(toRecord(dump)).toEqual({
    'Ship-to Country': 'NL',
    Owner: 'planner.qa',
    Comment: '',
    'Requested Quantity': '250',
  });
  expect(toRecord([])).toEqual({});
});

test('has on other alerts', () => {
  const list = [a('NO-ETA', 'Medium'), a('QTY-SHORT', 'High')];
  expect(has('QTY-SHORT')(list)).toBe(true);
  expect(has('QTY-SHORT', 'NO-ETA')(list)).toBe(true);
  expect(has('NO-ETA', 'LATE')(list)).toBe(false);
  expect(has()(list)).toBe(true);
});

test('describeAlerts: duplicates keep the highest severity, ties by code', () => {
  const list = [
    a('PEND-CONF', 'Low'),
    a('QTY-SHORT', 'Medium'),
    a('PEND-CONF', 'High'),
    a('NO-ETA', 'Medium'),
    a('LATE', 'High'),
    a('DUE-SOON', 'Low'),
    a('QTY-SHORT', 'Low'),
  ];
  const before = list.map((x) => x.code);
  expect(describeAlerts(list)).toBe('LATE (High), PEND-CONF (High), NO-ETA (Medium), QTY-SHORT (Medium), DUE-SOON (Low)');
  expect(list.map((x) => x.code)).toEqual(before);
});

test('describeAlerts with one alert', () => {
  expect(describeAlerts([a('PEND-OVERDUE', 'High')])).toBe('PEND-OVERDUE (High)');
  expect(describeAlerts([a('DUE-SOON', 'Low'), a('DUE-SOON', 'Low')])).toBe('DUE-SOON (Low)');
});
