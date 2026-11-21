---
id: pw-reporter
title: Reporter API — class implements Reporter, onTestEnd, onEnd, result.status
cat: B
summary: Reporter là một class Playwright gọi trong lúc chạy (onBegin, onTestEnd, onEnd…) để bạn tự viết báo cáo — đếm kết quả, đọc tag, gom attachment, ghi file.
related: pw-config, pw-tags, pw-test-info, pw-test-skip, ts-interface, ts-union-literal
---

## Là gì

Sau khi chạy, Playwright in báo cáo qua các **reporter** có sẵn (`list`, `html`, `json`…). Khi nhóm của bạn cần một báo cáo riêng — "test case nào có bằng chứng cho bước nào", một dòng tóm tắt cho CI, gửi kết quả lên hệ thống quản lý test — bạn viết **reporter riêng**.

Reporter là một **class** (khuôn để tạo object) **implements** (thực thi) interface `Reporter`: bạn viết các hàm có tên quy định sẵn, Playwright gọi chúng vào đúng lúc:

| Hàm | Gọi khi nào | Nhận gì |
|---|---|---|
| `onBegin(config, suite)` | trước khi chạy test đầu | cấu hình, cây test |
| `onTestBegin(test, result)` | mỗi test bắt đầu | |
| `onTestEnd(test, result)` | mỗi test kết thúc | `test`: tên, `tags`, vị trí; `result`: `status`, `error`, `attachments`, `duration`, `retry` |
| `onEnd(result)` | sau test cuối | `result.status` của cả lần chạy |

`result.status` là một trong: `'passed'`, `'failed'`, `'timedOut'`, `'skipped'`, `'interrupted'`.

## Cú pháp

```ts
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class MyReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult): void {
    // test.title, test.tags, result.status, result.error?.message, result.attachments
  }
  onEnd(result: FullResult): void {
    // result.status: 'passed' | 'failed' | 'timedout' | 'interrupted'
  }
}
```

Khai báo trong config (đường dẫn tới file):

```ts
reporter: [['list'], ['./reporters/summary-reporter.ts']],
```

## Ví dụ

Đếm kết quả, coi timedOut/interrupted là fail:

```ts
export default class SummaryReporter implements Reporter {
  private counts = { passed: 0, failed: 0, skipped: 0 };

  onTestEnd(_test: TestCase, result: TestResult): void {
    if (result.status === 'passed') this.counts.passed += 1;
    else if (result.status === 'skipped') this.counts.skipped += 1;
    else this.counts.failed += 1;                       // failed, timedOut, interrupted
  }

  onEnd(): void {
    console.log(`[summary] passed ${this.counts.passed}, failed ${this.counts.failed}, skipped ${this.counts.skipped}`);
  }
}
```

Gom bằng chứng theo tag `@case:` / `@steps:` và tên attachment `step-<n> — …`:

```ts
onTestEnd(test: TestCase, result: TestResult): void {
  const caseId = test.tags.find((t) => t.startsWith('@case:'))?.slice('@case:'.length);
  if (!caseId) return;
  for (const attachment of result.attachments) {
    const step = /^step-(\d+) — /.exec(attachment.name)?.[1];
    if (step) console.log(`case ${caseId} step ${step}: ${attachment.name}`);
  }
  if (result.status !== 'passed') console.log(`case ${caseId} failed: ${result.error?.message ?? 'no message'}`);
}
```

Logic của reporter là JavaScript thuần, nên bạn thử được với dữ liệu giả:

```ts try
type Result = { status: string; error?: { message: string } };
const results: Result[] = [
  { status: 'passed' },
  { status: 'timedOut', error: { message: 'Test timeout of 30000ms exceeded.' } },
  { status: 'skipped' },
  { status: 'failed' },
];
const counts = { passed: 0, failed: 0, skipped: 0 };
for (const r of results) {
  if (r.status === 'passed') counts.passed += 1;
  else if (r.status === 'skipped') counts.skipped += 1;
  else counts.failed += 1;
  if (r.status !== 'passed' && r.status !== 'skipped') console.log(r.error?.message ?? '(no error message)');
}
console.log(counts);
```

## Lỗi hay gặp

- **Chỉ đếm `'failed'` là fail**: test **hết giờ** có status `'timedOut'`, không phải `'failed'`. Coi "mọi thứ không phải passed/skipped" là fail.
- **Đọc `result.error.message` không có `?.`**: test pass không có `error` → "Cannot read properties of undefined". Viết `result.error?.message`.
- **Quên `export default`**: Playwright không tìm thấy class reporter.
- **Import từ `'@playwright/test'`** thay vì `'@playwright/test/reporter'` cho các kiểu `Reporter`, `TestCase`, `TestResult`.
- **Nhầm `test.tags` (reporter) với `test.info().tags` (trong test)**: trong reporter không có `test.info()`; tag nằm trên object `TestCase`.
- **Test được chạy lại (retry)** → `onTestEnd` gọi nhiều lần cho cùng một test. Dùng lần cuối (`result.retry` lớn nhất) hoặc ghi đè theo id test.
