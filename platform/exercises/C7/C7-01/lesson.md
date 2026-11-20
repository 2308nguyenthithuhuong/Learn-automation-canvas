# C7-01 — Reporter đầu tiên: đếm pass / fail / skip

Khi chạy `npx playwright test`, các dòng bạn thấy trong terminal (`✓ 1 test …`, `✘ 2 test …`) do một **reporter** in ra. Reporter là một class nhận **sự kiện** của lần chạy; Playwright có sẵn vài cái (`list`, `json`, `html`) và cho phép bạn viết reporter **của riêng mình** [B]. Các bộ test doanh nghiệp thật dùng reporter riêng để gửi kết quả lên công cụ quản lý test case, hoặc phân loại lỗi tự động.

## Reporter API [B]

```ts
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class MyReporter implements Reporter {
  onBegin(config, suite) { /* trước khi chạy test đầu tiên */ }
  onTestEnd(test: TestCase, result: TestResult) { /* mỗi khi một test xong */ }
  onEnd(result: FullResult) { /* sau test cuối cùng */ }
}
```

- `test.title` — tên test; `test.tags` — các tag (bài sau).
- `result.status` — `'passed' | 'failed' | 'timedOut' | 'skipped' | 'interrupted'`. **Chú ý**: một test hết giờ là `'timedOut'`, không phải `'failed'` — nhưng nó vẫn là một test **thất bại**.
- File phải `export default` class đó.

Reporter chạy trong tiến trình Node chính, nên dùng được `node:fs`, `node:path`:

```ts
import fs from 'node:fs';
import path from 'node:path';

const out = process.env.RUN_OUTPUT ?? '.';       // nền tảng cho biết thư mục kết quả của lần chạy
fs.writeFileSync(path.join(out, 'summary.txt'), 'hello\n');
```

## Đề bài

Nền tảng chạy một bộ test **cố định** (6 test, bạn không sửa được) cùng với reporter của bạn trong `reporter.ts`. Một số test **cố tình fail** — đó là dữ liệu cho reporter, không phải lỗi của bài.

1. Trong `onTestEnd`: đếm số test `passed`, `failed` (gồm cả `timedOut` và `interrupted`), `skipped`.
2. Trong `onEnd`: in ra console **và** ghi file `summary.txt` vào `process.env.RUN_OUTPUT`, đúng một dòng:

```
passed 3, failed 2, skipped 1
```

## Kiểm tra ẩn

- `summary.txt` có đúng dòng trên (đếm từ kết quả thật, không viết cứng).
- Luật: có `onTestEnd`, `onEnd`, dùng `RUN_OUTPUT`.
