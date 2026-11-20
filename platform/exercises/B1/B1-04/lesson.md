# B1-04 — Config: timeout, screenshot và trace

`playwright.config.ts` của project có một đoạn `use` và vài giới hạn thời gian. Mỗi dòng đều có lý do:

```ts
timeout: 30_000,             // [B] cả một test được chạy tối đa 30 giây
expect: { timeout: 5_000 },  // [B] mỗi web-first assertion chờ tối đa 5 giây
use: {
  baseURL: '...',
  screenshot: 'only-on-failure',   // [B] chụp màn hình cuối test, chỉ khi fail
  trace: 'retain-on-failure',      // [B] ghi trace, chỉ giữ lại file khi fail
},
```

(`30_000` chỉ là cách viết `30000` cho dễ đọc; đơn vị là mili-giây.)

## Trace là gì?

**Trace** là "hộp đen" của một lần chạy test: một file `trace.zip` ghi lại **từng bước** — mỗi thao tác, ảnh chụp trước và sau thao tác, DOM của trang lúc đó, log console, các request mạng. Khi một test fail trên máy chủ CI mà bạn không xem được, trace thường là thứ duy nhất cho bạn biết chuyện gì đã xảy ra.

Mở trace trên máy của bạn bằng:

```
npx playwright show-trace path/to/trace.zip
```

## Ghi đè config cho một spec

[B] `test.use({...})` đặt ở đầu file spec sẽ ghi đè các giá trị trong `use` của config, **chỉ cho file đó**:

```ts
import { expect, test } from '@fixtures';

test.use({ screenshot: 'on' });   // file này chụp màn hình cả khi pass

test('...', async ({ page }) => { ... });
```

Các giá trị của `trace`: `'off'`, `'on'` (luôn ghi và luôn giữ), `'retain-on-failure'`, `'on-first-retry'`.

## Đề bài

Spec có sẵn đang pass, nhưng vì config chỉ giữ trace khi fail nên báo cáo không có trace nào.

1. Thêm `test.use({ trace: 'on' })` ở đầu file (sau dòng `import`).
2. Chạy lại và tìm file trace trong phần đính kèm của báo cáo.
3. (Tự làm thêm, không chấm) Đổi tên heading trong test thành một chữ sai, chạy lại: test fail, và lần này có cả ảnh chụp màn hình lẫn trace. Nhớ sửa lại cho đúng trước khi nộp.
4. Trả lời các câu hỏi bên dưới.

## Kiểm tra ẩn

- Spec có `test.use({ trace: 'on' })`.
- Test pass và báo cáo có đính kèm trace.
- Câu hỏi về lệnh mở trace, ý nghĩa `retain-on-failure`, và `expect.timeout`.
