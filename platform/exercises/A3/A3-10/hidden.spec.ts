import { expect, test } from '@playwright/test';
import { atLeast, has, makeOrderNumbers, type Alert } from '@work';

const a = (code: string, severity: Alert['severity']): Alert => ({ code, severity, message: code });

test('one predicate, several lists, no codes', () => {
  const check = has('NO-ETA', 'QTY-SHORT');
  expect(check([a('QTY-SHORT', 'High'), a('NO-ETA', 'Low')])).toBe(true);
  expect(check([a('QTY-SHORT', 'High')])).toBe(false);
  expect(check([])).toBe(false);
  expect(has()([])).toBe(true);
});

test('atLeast for every level', () => {
  const list = [a('L', 'Low'), a('M', 'Medium'), a('H', 'High')];
  expect(list.filter(atLeast('Low')).map((x) => x.code)).toEqual(['L', 'M', 'H']);
  expect(list.filter(atLeast('Medium')).map((x) => x.code)).toEqual(['M', 'H']);
  expect(list.filter(atLeast('High')).map((x) => x.code)).toEqual(['H']);
});

test('two runs count on their own', () => {
  const first = makeOrderNumbers('K4M2P');
  const second = makeOrderNumbers('ZZ9');
  expect(first()).toBe('K4M2P1SOTST');
  expect(second()).toBe('ZZ91SOTST');
  expect(first()).toBe('K4M2P2SOTST');
  expect(first()).toBe('K4M2P3SOTST');
  expect(second()).toBe('ZZ92SOTST');
});
