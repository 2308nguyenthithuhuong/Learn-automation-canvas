import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const RANK = { passed: 0, skipped: 1, failed: 2 } as const;
type Outcome = keyof typeof RANK;

/** One result per test case (`@case:<id>`): the worst outcome of its tests wins. */
export default class CaseReporter implements Reporter {
  private cases = new Map<string, { outcome: string; tests: number }>();

  onTestEnd(test: TestCase, result: TestResult): void {
    const id = test.tags.find((tag) => tag.startsWith('@case:'))?.slice('@case:'.length);
    if (!id) return;
    const known = this.cases.get(id);
    // TODO 1: map result.status to an Outcome (timedOut / interrupted count as 'failed')
    // TODO 2: keep the WORST outcome of the case (RANK), not the last one
    this.cases.set(id, { outcome: result.status, tests: (known?.tests ?? 0) + 1 });
  }

  onEnd(): void {
    const cases = [...this.cases].map(([id, c]) => ({ id, outcome: c.outcome, tests: c.tests }));
    fs.writeFileSync(path.join(process.env.RUN_OUTPUT ?? '.', 'results.json'), JSON.stringify({ cases }, null, 2));
  }
}
