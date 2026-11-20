# C1-01 — `test` và `expect` lấy từ `@fixtures`

Từ module C trở đi, bạn viết spec theo **khung của một framework** (bộ khung code dùng chung cho cả đội), giống các bộ test doanh nghiệp thật. Viên gạch đầu tiên: **không ai import `test` từ `@playwright/test` nữa**.

## Vì sao có file fixtures chung?

Ở B6 bạn đã thấy `base.extend(...)` tạo **custom fixture**. Project luyện tập có sẵn file `kit/fixtures.ts`, gọi bằng **alias** (tên tắt của đường dẫn) `@fixtures`:

```ts
// kit/fixtures.ts (rút gọn)
export const test = base.extend<{ problems: PageProblems }>({
  problems: async ({ page }, use) => {
    // lắng nghe console error, page error, response >= 400 từ giây đầu tiên
  },
});
```

- [C] `import { test, expect } from '@fixtures'`: `test` này **chính là** test của Playwright, chỉ thêm fixture `problems`. Sửa file fixtures một lần, mọi spec đều được hưởng.
- [C] fixture `problems`: gồm ba mảng `consoleErrors`, `pageErrors` và `failedResponses`, ghi lại mọi thứ trang "kêu ca" trong lúc test chạy.
- [C] `significant(entries)`: bỏ đi **nhiễu đã biết** (mỗi nhiễu có comment giải thích trong fixtures) và giữ lại lỗi thật.

Các alias khác bạn sẽ dùng: `@utils/*` (helper của framework, ví dụ `@utils/app`) và `@env` (thông tin môi trường).

```ts
import { expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';

test('the app boots cleanly', async ({ page, problems }) => {
  await openAuthenticatedApp(page);                       // [C] mở app đã đăng nhập (C1-03 sẽ tự viết)
  expect(significant(problems.consoleErrors)).toEqual([]);
});
```

## Đề bài

Ứng dụng của module C là **Mini Ops**. `openAuthenticatedApp(page)` tự đăng nhập bằng tài khoản luyện tập.

1. Chạy thử file. TypeScript báo lỗi ở `problems`. Đọc lỗi và hiểu vì sao: `test` của `@playwright/test` **không có** fixture này.
2. Đổi import sang `@fixtures`, rồi chạy lại. Test fail vì console có một lỗi. Đọc nội dung lỗi đó.
3. Lỗi ấy là nhiễu đã biết của app. Sửa assertion để dùng `significant(problems.consoleErrors)`.

## Kiểm tra ẩn

- Không còn import nào từ `@playwright/test`.
- Console error được lọc bằng `significant(...)`.
- Test thật sự đăng nhập vào app.
