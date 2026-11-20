import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { describeRule, visibleColumns } from '@work';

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

const HEADER = `import { describeRule, visibleColumns, type Column, type FilterRule } from './work';`;
const PROBES: Probe[] = [
  { name: 'a rule without negate is fine', code: `const r: FilterRule = { column: 'Status', operator: 'equals', value: 'Open' };`, error: false },
  { name: 'a rule with negate is fine', code: `const r: FilterRule = { column: 'Status', operator: 'contains', value: 'O', negate: false };`, error: false },
  { name: 'negate is optional: boolean | undefined', code: `const r: FilterRule = { column: 'a', operator: 'equals', value: 'b' }; const n: boolean | undefined = r.negate;`, error: false },
  { name: 'value is required', code: `const r: FilterRule = { column: 'Status', operator: 'equals' };`, error: true },
  { name: 'operator is required', code: `const r: FilterRule = { column: 'Status', value: 'Open' };`, error: true },
  { name: 'negate must be a boolean', code: `const r: FilterRule = { column: 'Status', operator: 'equals', value: 'Open', negate: 'yes' };`, error: true },
  { name: 'unknown properties are refused', code: `const r: FilterRule = { column: 'Status', operator: 'equals', value: 'Open', ignoreCase: true };`, error: true },
  { name: 'a column with only a name is fine', code: `const c: Column = { name: 'Order' };`, error: false },
  { name: 'visible must be a boolean', code: `const c: Column = { name: 'Order', visible: 'no' };`, error: true },
  { name: 'visibleColumns takes Column[]', code: `const names: string[] = visibleColumns([{ name: 'A', visible: false }]);`, error: false },
  { name: 'describeRule refuses a bare string', code: `describeRule('Status equals Open');`, error: true },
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

test('more rules', () => {
  expect(describeRule({ column: 'Material', operator: 'contains', value: 'MAT-1' })).toBe('Material contains "MAT-1"');
  expect(describeRule({ column: 'Country', operator: 'starts with', value: 'D', negate: true })).toBe('Country not starts with "D"');
  expect(describeRule({ column: 'Plant', operator: 'equals', value: '0100', negate: false })).toBe('Plant equals "0100"');
});

test('more columns', () => {
  expect(visibleColumns([])).toEqual([]);
  expect(visibleColumns([{ name: 'A', visible: false }, { name: 'B', visible: false }])).toEqual([]);
  expect(visibleColumns([{ name: 'Qty' }, { name: 'Due', visible: true }, { name: 'Note', visible: false }, { name: 'Plant' }])).toEqual(['Qty', 'Due', 'Plant']);
});
