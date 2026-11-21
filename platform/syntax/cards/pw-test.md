---
id: pw-test
title: test(title, async ({ page }) => { ... }) — khai báo một test
cat: B
summary: Hàm test() đăng ký một kịch bản kiểm thử gồm tên và một hàm async; Playwright đưa sẵn page (một tab trình duyệt mới) vào hàm đó.
related: pw-describe, pw-hooks, pw-fixtures, pw-tags, pw-step, async-await, arrow-function, destructuring
---

## Là gì

Một **test** là một kịch bản kiểm tra: "mở trang, bấm nút, kiểm tra thấy chữ X". Trong Playwright, bạn khai báo test bằng hàm **`test`**, truyền vào:

1. **tên** (title) — một chuỗi mô tả hành vi, sẽ hiện trong báo cáo;
2. **thân test** — một **hàm async** (hàm bất đồng bộ, xem [async-await](#/syntax/async-await)) chứa các bước.

Hàm thân test nhận một object chứa **fixture** (đồ dùng chuẩn bị sẵn). Hay dùng nhất là `page`: một tab trình duyệt **mới tinh** cho riêng test đó. Cú pháp `({ page })` là [destructuring](#/syntax/destructuring): "lấy thuộc tính `page` ra khỏi object".

Mỗi test chạy độc lập: test A không thấy cookie, localStorage hay tab của test B.

## Cú pháp

```ts
import { expect, test } from '@playwright/test';   // hoặc '@fixtures' trong practice kit

test('tên mô tả hành vi', async ({ page }) => {
  // các bước, mỗi lệnh Playwright có await
});

test('tên', { tag: '@smoke' }, async ({ page }) => { ... });   // có thêm tuỳ chọn (xem pw-tags)
test('tên', async ({ page, context, request, browser }) => { ... }); // nhiều fixture
```

Các fixture có sẵn: `page` (tab), `context` (phiên trình duyệt chứa tab), `browser`, `request` (gọi API không cần trang), `browserName`.

## Ví dụ

```ts
import { expect, test } from '@fixtures';

test('the home screen welcomes the user', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});

test('the orders table lists 12 orders', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load orders' }).click();
  await expect(page.locator('#orders-table tbody tr')).toHaveCount(12);
});
```

Báo cáo:

```
✓ home.spec.ts:3:5 › the home screen welcomes the user (1.1s)
✓ home.spec.ts:8:5 › the orders table lists 12 orders (1.6s)
```

## Đặt tên test tốt

Tên nên mô tả **hành vi mong đợi**, đọc như một câu: `'a read-only user cannot delete an order'`. Không dùng `'test 1'`, `'check'`. Khi test fail, tên là thứ đầu tiên người khác đọc.

## Lỗi hay gặp

- **Quên `async`**: `test('x', ({ page }) => { await ... })` → lỗi cú pháp "await is only valid in async functions".
- **Quên `await`** trước lệnh Playwright: test kết thúc trước khi lệnh chạy xong, báo pass sai hoặc lỗi lạ "Target page, context or browser has been closed".
- **Viết `(page) =>` thay vì `({ page }) =>`**: khi đó `page` là cả object fixture, `page.goto` không tồn tại → "page.goto is not a function".
- **Hai test trùng tên trong cùng file** → Playwright báo lỗi "duplicate test title".
- **Để test phụ thuộc nhau** (test 2 cần dữ liệu test 1 tạo): khi chạy riêng test 2 sẽ fail. Chuẩn bị dữ liệu trong hook hoặc fixture (xem [pw-hooks](#/syntax/pw-hooks)).
