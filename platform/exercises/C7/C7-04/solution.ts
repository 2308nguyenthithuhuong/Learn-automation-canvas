import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const STEP_EVIDENCE = /^step-(\d+) — /;

/** Evidence per test case and step: case → step id → attachment names, every declared step listed. */
export default class EvidenceReporter implements Reporter {
  private evidence: Record<string, Record<string, string[]>> = {};

  onTestEnd(test: TestCase, result: TestResult): void {
    const tag = (prefix: string) => test.tags.find((t) => t.startsWith(prefix))?.slice(prefix.length);
    const caseId = tag('@case:');
    if (!caseId) return;
    const steps = (this.evidence[caseId] ??= {});
    for (const id of (tag('@steps:') ?? '').split(',').map((s) => s.trim()).filter(Boolean)) steps[id] ??= [];
    for (const attachment of result.attachments) {
      const step = STEP_EVIDENCE.exec(attachment.name)?.[1];
      if (step) (steps[step] ??= []).push(attachment.name);
    }
  }

  onEnd(): void {
    fs.writeFileSync(path.join(process.env.RUN_OUTPUT ?? '.', 'evidence.json'), JSON.stringify(this.evidence, null, 2));
  }
}
