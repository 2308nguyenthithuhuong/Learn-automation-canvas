import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { countByStatus, DEFAULT_SPEC, rowDetailValues, salesOrderSpec } from '@work';

type Probe = { name: string; code: string; error: boolean };

/**
 * Type-check snippets against work.ts with the TypeScript compiler. A snippet with `error: true`
 * must NOT compile. Returns what went wrong per snippet name ('imports' = the import line itself).
 */
function typeProbes(header: string, probes: Probe[]): Map<string, string> {
  const lines = header.split('\n');
  const owner: (string | undefined)[] = lines.map(() => undefined);
  for (const p of probes) {
    if (p.error) { lines.push('// @ts-expect-error'); owner.push(p.name); }
    lines.push(`{ ${p.code} }`);
    owner.push(p.name);
  }
  const file = path.join(__dirname, 'types.probe.ts');
  fs.writeFileSync(file, lines.join('\n'));
  const { config } = ts.readConfigFile(path.join(__dirname, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, __dirname);
  const program = ts.createProgram([file], { ...options, noEmit: true, types: [] });
  const problems = new Map<string, string>();
  for (const d of ts.getPreEmitDiagnostics(program)) {
    if (!d.file || path.resolve(d.file.fileName) !== path.resolve(file) || d.start === undefined) continue;
    const name = owner[d.file.getLineAndCharacterOfPosition(d.start).line] ?? 'imports';
    const text = d.code === 2578 ? 'this line should be refused by TypeScript, but it compiles' : ts.flattenDiagnosticMessageText(d.messageText, ' ');
    problems.set(name, [problems.get(name), text].filter(Boolean).join(' | '));
  }
  return problems;
}

const HEADER = `import { countByStatus, rowDetailValues, salesOrderSpec, type SalesOrderSpec } from './work';`;
const PROBES: Probe[] = [
  { name: 'salesOrderSpec() with nothing', code: `const s: SalesOrderSpec = salesOrderSpec();`, error: false },
  { name: 'salesOrderSpec with one field', code: `salesOrderSpec({ quantity: 3 });`, error: false },
  { name: 'salesOrderSpec refuses a text quantity', code: `salesOrderSpec({ quantity: '3' });`, error: true },
  { name: 'salesOrderSpec refuses unknown fields', code: `salesOrderSpec({ colour: 'red' });`, error: true },
  { name: 'rowDetailValues gives a Promise of Record<string, string>', code: `const p: Promise<Record<string, string>> = rowDetailValues(async () => []);`, error: false },
  { name: 'rowDetailValues values are strings', code: `async () => { const v = await rowDetailValues(async () => []); const n: number = v['Order']; };`, error: true },
  { name: 'countByStatus values are numbers', code: `const n: number = countByStatus([])['Open'];`, error: false },
  { name: 'countByStatus is not a string map', code: `const s: string = countByStatus([])['Open'];`, error: true },
];

let problems = new Map<string, string>();
test.beforeAll(() => {
  problems = typeProbes(HEADER, PROBES);
});

for (const probe of PROBES) {
  test(`types: ${probe.name}`, () => {
    expect(problems.get('imports'), 'importing from work.ts failed').toBeUndefined();
    expect(problems.get(probe.name), probe.code).toBeUndefined();
  });
}

test('salesOrderSpec overrides several fields and keeps the defaults intact', () => {
  const before = { ...DEFAULT_SPEC };
  expect(salesOrderSpec()).toEqual(before);
  expect(salesOrderSpec({ country: 'DE', material: 'MAT-900' })).toEqual({ ...before, country: 'DE', material: 'MAT-900' });
  expect(salesOrderSpec({ material: 'A', quantity: 9, country: 'FR', requestedDate: '2031-12-01' })).toEqual({ material: 'A', quantity: 9, country: 'FR', requestedDate: '2031-12-01' });
  expect(DEFAULT_SPEC, 'DEFAULT_SPEC must not be changed').toEqual(before);
  expect(salesOrderSpec(), 'each call must return a new object').not.toBe(DEFAULT_SPEC);
});

test('rowDetailValues on other data', async () => {
  expect(await rowDetailValues(async () => [])).toEqual({});
  const values = await rowDetailValues(async () => [['  Material', 'MAT-300  '], ['Requested Date ', ' 2030-05-02'], ['Plant', '0100']]);
  expect(values).toEqual({ Material: 'MAT-300', 'Requested Date': '2030-05-02', Plant: '0100' });
});

test('countByStatus on other data', () => {
  expect(countByStatus([])).toEqual({});
  expect(countByStatus(['In Transit', 'Blocked', 'In Transit', 'In Transit'])).toEqual({ 'In Transit': 3, Blocked: 1 });
});
