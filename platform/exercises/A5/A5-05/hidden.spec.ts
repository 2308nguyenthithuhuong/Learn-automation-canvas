import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { canApprove, Role, roleFromLabel } from '@work';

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

const HEADER = `import { canApprove, Role, roleFromLabel } from './work';`;
const PROBES: Probe[] = [
  { name: 'Role members exist', code: `const all: Role[] = [Role.Super, Role.Planner, Role.Approver, Role.Logistics, Role.Viewer];`, error: false },
  { name: 'canApprove refuses a bare string', code: `canApprove('Super Role');`, error: true },
  { name: 'a bare string is not a Role', code: `const r: Role = 'Read Only';`, error: true },
  { name: 'roleFromLabel returns a Role', code: `const r: Role = roleFromLabel('Read Only');`, error: false },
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

test('exactly the five roles, with their labels', () => {
  expect(Object.values(Role).sort()).toEqual(['Logistics Manager', 'Order Approver', 'Read Only', 'Super Role', 'Supply Planner']);
  expect(Role.Logistics).toBe('Logistics Manager');
  expect(Role.Viewer).toBe('Read Only');
});

test('every label maps back to its role, spaces ignored', () => {
  expect(roleFromLabel('Super Role')).toBe(Role.Super);
  expect(roleFromLabel('  Order Approver ')).toBe(Role.Approver);
  expect(roleFromLabel('Logistics Manager')).toBe(Role.Logistics);
  expect(roleFromLabel('Read Only\t')).toBe(Role.Viewer);
});

test('unknown labels throw and name the label', () => {
  expect(() => roleFromLabel('Supply Planer')).toThrow(/Supply Planer/);
  expect(() => roleFromLabel('super role')).toThrow(/super role/);
  expect(() => roleFromLabel('Planner')).toThrow(/Planner/);
  expect(() => roleFromLabel('')).toThrow();
});

test('only Super and Approver may approve', () => {
  expect(canApprove(Role.Super)).toBe(true);
  expect(canApprove(Role.Approver)).toBe(true);
  expect(canApprove(Role.Logistics)).toBe(false);
  expect(canApprove(Role.Viewer)).toBe(false);
});
