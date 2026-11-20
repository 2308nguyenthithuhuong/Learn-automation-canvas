// The platform's convention linter: reads the learner's spec as text and checks the house rules.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const raw = (): string => fs.readFileSync(path.join(path.dirname(test.info().file), 'exercise.spec.ts'), 'utf-8');
const code = (): string => raw().replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

/** The text between the parenthesis at `open` and its partner, skipping strings. */
function argumentsAt(source: string, open: number): string {
  let depth = 0;
  let quote = '';
  for (let i = open; i < source.length; i += 1) {
    const c = source[i];
    if (quote) {
      if (c === '\\') i += 1;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if ('([{'.includes(c)) depth += 1;
    else if (')]}'.includes(c)) {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  return source.slice(open + 1);
}

/** Split on the commas that are not nested in brackets or strings. */
function topLevelArguments(args: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < args.length; i += 1) {
    const c = args[i];
    if (quote) {
      if (c === '\\') i += 1;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if ('([{'.includes(c)) depth += 1;
    else if (')]}'.includes(c)) depth -= 1;
    else if (c === ',' && depth === 0) { parts.push(args.slice(start, i)); start = i + 1; }
  }
  parts.push(args.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

const lineOf = (source: string, index: number) => source.slice(0, index).split('\n').length;

test('convention: the header names the case, the rule and what is out of scope', () => {
  const header = /^\s*\/\*\*([\s\S]*?)\*\//.exec(raw())?.[1] ?? '';
  expect(header, 'the file must start with a /** ... */ header comment').not.toBe('');
  expect(header, 'the header must name the test case (e.g. "TC-9600")').toMatch(/TC-\d+/);
  expect(header, 'the header must state the business rule on a "Rule:" line').toMatch(/Rule:\s*\S/);
  expect(header, 'the header must say what is NOT tested on an "Out of scope:" line').toMatch(/Out of scope:\s*\S/);
});

test('convention: every assertion carries a message naming the cause', () => {
  const source = code();
  const bare: number[] = [];
  for (const match of source.matchAll(/\bexpect(\.soft)?\s*\(/g)) {
    const open = match.index! + match[0].length - 1;
    if (topLevelArguments(argumentsAt(source, open)).length < 2) bare.push(lineOf(source, match.index!));
  }
  for (const match of source.matchAll(/\bexpect\s*\.poll\s*\(/g)) {
    const args = topLevelArguments(argumentsAt(source, match.index! + match[0].length - 1));
    if (!/\bmessage\s*:/.test(args[1] ?? '')) bare.push(lineOf(source, match.index!));
  }
  expect(bare, `expect(...) without a message on line(s) ${bare.join(', ')} — add expect(value, 'what went wrong')`).toEqual([]);
});

test('convention: the test budget covers the waits inside', () => {
  const source = code();
  const call = /test\.setTimeout\s*\(([^)]*)\)/.exec(source);
  expect(call, 'the spec must set its own budget with test.setTimeout(...)').not.toBeNull();
  const expression = call![1].trim();
  expect(expression, 'write the budget as a sum of number literals, e.g. test.setTimeout(30_000 + 60_000)').toMatch(/^[\d_\s+]+$/);
  const budget = expression.split('+').reduce((sum, n) => sum + Number(n.replace(/[_\s]/g, '')), 0);
  const inner = [...source.matchAll(/timeout:\s*([\d_]+)/g)].reduce((sum, m) => sum + Number(m[1].replace(/_/g, '')), 0);
  expect(budget, `test.setTimeout(${budget}) must exceed the waits inside (${inner} ms) plus room for sign-in and cleanup`).toBeGreaterThanOrEqual(inner + 30_000);
});
