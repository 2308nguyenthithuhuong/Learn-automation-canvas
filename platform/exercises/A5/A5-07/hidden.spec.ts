import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { documentIds, isOrderRow, orderRows } from '@work';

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

const HEADER = `import { isOrderRow } from './work';`;
const PROBES: Probe[] = [
  { name: 'isOrderRow narrows inside an if', code: `const v: unknown = {}; if (isOrderRow(v)) { const id: string = v.id; const s: string = v.status; }`, error: false },
  { name: 'without the check, an unknown has no id', code: `const v: unknown = {}; const id: string = v.id;`, error: true },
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

test('documentIds drops undefined, null and empty ids', () => {
  expect(documentIds([])).toEqual([]);
  expect(documentIds([{ documentId: '', status: 'Open' }, { documentId: null, status: 'x' }, { status: 'y' }])).toEqual([]);
  expect(documentIds([{ documentId: 'A-9', status: 'x' }, { documentId: '', status: 'x' }, { documentId: 'A-3', status: 'x' }, { documentId: null, status: 'x' }])).toEqual(['A-9', 'A-3']);
});

test('isOrderRow checks both fields and their types', () => {
  expect(isOrderRow({ id: 'SO-1', status: 'Open' })).toBe(true);
  expect(isOrderRow({ id: 'SO-1', status: 'Open', extra: 1 })).toBe(true);
  expect(isOrderRow({ id: 'SO-1' })).toBe(false);
  expect(isOrderRow({ status: 'Open' })).toBe(false);
  expect(isOrderRow({ id: 'SO-1', status: 3 })).toBe(false);
  expect(isOrderRow({ id: null, status: 'Open' })).toBe(false);
  expect(isOrderRow(null)).toBe(false);
  expect(isOrderRow(undefined)).toBe(false);
  expect(isOrderRow('SO-1')).toBe(false);
  expect(isOrderRow(42)).toBe(false);
});

test('orderRows keeps only order rows, in order', () => {
  const a = { id: 'A', status: 'Open' };
  const b = { id: 'B', status: 'Closed' };
  expect(orderRows([a, { id: 'C' }, 0, b, [], { id: 'D', status: undefined }])).toEqual([a, b]);
  expect(orderRows([])).toEqual([]);
});
