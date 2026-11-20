import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/** Counts outcomes and writes one summary line. A timed-out or interrupted test is a failure too. */
export default class SummaryReporter implements Reporter {
  private counts = { passed: 0, failed: 0, skipped: 0 };

  onTestEnd(_test: TestCase, result: TestResult): void {
    if (result.status === 'passed') this.counts.passed += 1;
    else if (result.status === 'skipped') this.counts.skipped += 1;
    else this.counts.failed += 1;
  }

  onEnd(): void {
    const line = `passed ${this.counts.passed}, failed ${this.counts.failed}, skipped ${this.counts.skipped}`;
    console.log(`[summary] ${line}`);
    fs.writeFileSync(path.join(process.env.RUN_OUTPUT ?? '.', 'summary.txt'), `${line}\n`);
  }
}
