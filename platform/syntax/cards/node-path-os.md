---
id: node-path-os
title: path.join / os.tmpdir() / process.env — đường dẫn, thư mục tạm, biến môi trường
cat: A
summary: path.join ghép đường dẫn đúng cho mọi hệ điều hành; os.tmpdir() cho thư mục tạm; process.env đọc biến môi trường (luôn là string | undefined).
related: node-fs, nullish-coalescing, json, import-export
---

## Là gì

Ba công cụ có sẵn của Node.js đi cùng [`fs`](#/syntax/node-fs):

- **`path.join(a, b, c)`** ghép các phần thành **một đường dẫn**, tự dùng đúng dấu phân cách của hệ điều hành (`\` trên Windows, `/` trên macOS/Linux) và dọn các dấu thừa. Đừng tự ghép bằng `+ '/' +`: code sẽ gãy trên máy khác. Anh em: `path.dirname(p)` (thư mục chứa), `path.basename(p)` (tên file), `path.extname(p)` (đuôi), `path.resolve(...)` (đường dẫn tuyệt đối).
- **`os.tmpdir()`** trả về **thư mục tạm** của máy: nơi an toàn để ghi file thử rồi bỏ đi, không làm bẩn thư mục dự án.
- **`process.env`** là object chứa các **biến môi trường** (environment variables): các giá trị được đặt *bên ngoài* code, khi khởi chạy lệnh, ví dụ `RUN_OUTPUT=out npx playwright test`. Dùng cho thư mục kết quả, địa chỉ môi trường test, tài khoản… Mọi giá trị trong `process.env` đều là **`string | undefined`**: không đặt thì là `undefined`, đặt `3` thì vẫn là chuỗi `'3'`.

## Cú pháp

```ts
import path from 'node:path';
import os from 'node:os';

path.join('test-results', 'run-1', 'report.json')   // 'test-results/run-1/report.json' (hoặc dấu \ trên Windows)
path.join(os.tmpdir(), 'orders.json')

const outDir = process.env.RUN_OUTPUT ?? 'test-results';   // giá trị dự phòng
const retries = Number(process.env.RETRIES ?? '2');         // đổi sang số
if (!process.env.BASE_URL) throw new Error('BASE_URL is not set');
```

## Ví dụ

(Các ô thử chạy trong trình duyệt, nơi không có `path`, `os`, `process`. Ví dụ Node.js có kết quả trong chú thích.)

```ts
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const dir = path.join(os.tmpdir(), 'e2e-demo');      // ví dụ: C:\Users\me\AppData\Local\Temp\e2e-demo
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'state.json');
fs.writeFileSync(file, JSON.stringify({ ok: true }));

console.log(path.basename(file));    // state.json
console.log(path.extname(file));     // .json
console.log(path.dirname(file) === dir);   // true

// Thư mục kết quả do người chạy quyết định:
//   RUN_OUTPUT=out/run-42 npx playwright test
fs.writeFileSync(path.join(process.env.RUN_OUTPUT ?? 'test-results', 'summary.json'), '{}');
```

Biến môi trường luôn là chuỗi hoặc `undefined`. Mô phỏng bằng một object thường để thử:

```ts try
const env: Record<string, string | undefined> = { RETRIES: '3', HEADLESS: 'false' };  // giả lập process.env

const retries = Number(env.RETRIES ?? '1');          // 3 (số)
const headless = env.HEADLESS !== 'false';           // false: chuỗi 'false' vẫn là truthy!
const outDir = env.RUN_OUTPUT ?? 'test-results';     // không đặt → dự phòng

console.log(retries + 1, headless, outDir);
console.log(Boolean('false'));                       // true ← bẫy
```

Tại sao không tự ghép chuỗi đường dẫn:

```ts try
const base = 'test-results/';
const name = '/report.json';
console.log(base + '/' + name);   // test-results///report.json ← dấu thừa
// path.join(base, name) cho 'test-results/report.json'
```

## Lỗi hay gặp

- **Ghép đường dẫn bằng `+`**: dấu `/` thừa hoặc thiếu, và sai dấu phân cách trên Windows. Dùng `path.join`.
- **Coi biến môi trường là số/boolean**: `process.env.RETRIES + 1` là `'31'`; `if (process.env.HEADLESS)` đúng cả khi giá trị là `'false'`. Đổi kiểu rõ ràng.
- **Không xử lý `undefined`**: biến chưa đặt làm đường dẫn thành `'undefined/report.json'`. Dùng `??` với giá trị dự phòng, hoặc throw nếu bắt buộc.
- **Ghi file test vào thư mục dự án**: làm bẩn kho mã. Dùng `os.tmpdir()` hoặc thư mục kết quả.
- **Quên `import`**: `path is not defined`. Thêm `import path from 'node:path'` (tương tự `os`, `fs`).
- **Ghi bí mật (mật khẩu) thẳng vào code**: đặt trong biến môi trường, không commit.
