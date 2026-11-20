import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { lineLabel, linesOfMaterial, openQuantity, reportHeader, reportLines, totalOpen, type OrderLine } from '@work';

test('no type check was switched off', () => {
  const source = fs.readFileSync(path.join(__dirname, 'work.ts'), 'utf-8');
  expect(source, 'fix the errors instead of silencing them').not.toMatch(/@ts-(ignore|expect-error|nocheck)/);
});

const lines: OrderLine[] = [
  { id: 'A-7', material: 'MAT-900', quantity: 30, confirmed: 30 },
  { id: 'A-8', material: 'MAT-100', quantity: 12, confirmed: 0 },
  { id: 'A-9', material: 'MAT-900', quantity: 8 },
  { id: 'B-1', material: 'MAT-300', quantity: 100, confirmed: 25 },
];

test('open quantity with and without a confirmation', () => {
  expect(lines.map(openQuantity)).toEqual([0, 12, 8, 75]);
  expect(totalOpen(lines)).toBe(95);
  expect(totalOpen([])).toBe(0);
});

test('labels and report lines', () => {
  expect(lineLabel(lines[3])).toBe('B-1 / MAT-300');
  expect(reportLines(lines)).toEqual(['A-7 / MAT-900: 0', 'A-8 / MAT-100: 12', 'A-9 / MAT-900: 8', 'B-1 / MAT-300: 75']);
});

test('the report header pads the count', () => {
  expect(reportHeader(4)).toBe('Report for 0004 lines');
  expect(reportHeader(0)).toBe('Report for 0000 lines');
  expect(reportHeader(1234)).toBe('Report for 1234 lines');
});

test('lines of one material', () => {
  expect(linesOfMaterial(lines, 'MAT-900').map((l) => l.id)).toEqual(['A-7', 'A-9']);
  expect(linesOfMaterial(lines, 'MAT-555')).toEqual([]);
});
