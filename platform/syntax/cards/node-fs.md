---
id: node-fs
title: fs.readFileSync / fs.writeFileSync — đọc và ghi file (Node.js)
cat: A
summary: Module fs của Node.js đọc nội dung file thành chuỗi và ghi chuỗi ra file; kết hợp JSON.parse/stringify để lưu và đọc dữ liệu có cấu trúc.
related: json, node-path-os, import-export, try-catch-finally
---

## Là gì

Test Playwright chạy trong **Node.js** (môi trường chạy JavaScript ngoài trình duyệt), nên nó được phép làm việc với **file** trên máy: đọc dữ liệu đầu vào, ghi báo cáo, lưu trạng thái đăng nhập, ghi một file tóm tắt lỗi (triage) để người khác đọc. Module có sẵn **`fs`** (file system) cung cấp:

| Hàm | Làm gì |
|---|---|
| `fs.readFileSync(path, 'utf-8')` | đọc cả file thành **chuỗi** |
| `fs.writeFileSync(path, text)` | ghi chuỗi ra file (**ghi đè** nếu đã có) |
| `fs.appendFileSync(path, text)` | ghi thêm vào cuối file |
| `fs.existsSync(path)` | file/thư mục có tồn tại không |
| `fs.mkdirSync(dir, { recursive: true })` | tạo thư mục (cả các thư mục cha) |

Chữ **`Sync`** nghĩa là **đồng bộ**: hàm chạy xong mới trả về, không cần `await`. Có bản bất đồng bộ trong `fs/promises` (`await readFile(...)`), nhưng với file nhỏ trong test, bản Sync đơn giản và đủ dùng.

File chỉ chứa **chữ**. Muốn lưu object, đổi sang [JSON](#/syntax/json) trước khi ghi, và `JSON.parse` sau khi đọc. Đường dẫn nên dựng bằng [`path.join`](#/syntax/node-path-os).

> Các ô "▶ Thử ngay" chạy trong trình duyệt, nơi không có `fs`. Ví dụ dưới đây là code Node.js; kết quả ghi trong chú thích. Phần thuần JavaScript (tạo nội dung) thì thử được.

## Cú pháp

```ts
import fs from 'node:fs';
import path from 'node:path';

const text = fs.readFileSync(path.join(dir, 'data.json'), 'utf-8');
const data = JSON.parse(text) as Data;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'result.json'), JSON.stringify(result, null, 2));
```

## Ví dụ

Đọc dữ liệu đầu vào và ghi kết quả:

```ts
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

interface Order { id: string; status: string }

const file = path.join(os.tmpdir(), 'orders.json');
fs.writeFileSync(file, JSON.stringify([{ id: 'SO-1', status: 'Open' }], null, 2));

const orders = JSON.parse(fs.readFileSync(file, 'utf-8')) as Order[];
console.log(orders[0].status);                 // Open

orders[0].status = 'Closed';
fs.writeFileSync(file, JSON.stringify(orders, null, 2));   // ghi đè
```

Ghi một file triage vào thư mục kết quả của lần chạy (thư mục lấy từ biến môi trường):

```ts
const outDir = process.env.RUN_OUTPUT ?? 'test-results';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'triage.md'), report);
```

Phần tạo nội dung báo cáo là JavaScript thuần, thử được:

```ts try
const failures = [
  { test: 'close order', error: 'expected Closed, got Open' },
  { test: 'filter plant', error: 'row SO-9 not found' },
];
const report = [
  '# Triage',
  '',
  ...failures.map((f) => `- **${f.test}**: ${f.error}`),
  '',
].join('\n');
console.log(report);
```

## Lỗi hay gặp

- **Quên `'utf-8'`**: `fs.readFileSync(path)` trả về một **Buffer** (dữ liệu nhị phân), không phải chuỗi; `JSON.parse` vẫn chạy nhưng `.includes`, `.split` thì không như mong đợi. Luôn truyền `'utf-8'`.
- **Ghi object trực tiếp**: `fs.writeFileSync(file, obj)` → lỗi kiểu hoặc file chứa `[object Object]`. `JSON.stringify` trước.
- **Thư mục chưa tồn tại**: `ENOENT: no such file or directory`. Tạo bằng `mkdirSync(dir, { recursive: true })`.
- **Đường dẫn tương đối hiểu sai**: `'data.json'` tính từ **thư mục đang chạy lệnh**, không phải từ file `.ts`. Dựng đường dẫn tuyệt đối bằng `path.join(__dirname, ...)` hoặc từ một biến môi trường.
- **Ghi vào thư mục dùng chung giữa các worker song song**: hai test ghi cùng một file sẽ đè nhau. Đặt tên file theo test hoặc dùng thư mục riêng cho mỗi lần chạy.
- **Dùng `fs` trong code chạy trong trang** (`page.evaluate`): trình duyệt không có `fs`.
