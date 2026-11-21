---
id: conv-automated-on
title: Quy ước — automatedOn(...) khai báo spec chạy ở môi trường nào
cat: C
summary: Dòng automatedOn('practice-test') ở đầu mỗi spec nói rõ spec được tự động hoá cho môi trường nào; chạy ở nơi khác thì cả file fail ngay với thông báo rõ ràng.
related: kit-automated-on, kit-env-patience, pw-hooks, conv-spec-header, conv-failure-messages
---

## Là gì

Một bộ test doanh nghiệp chạy trên nhiều **môi trường** (dev, test, staging…). Dữ liệu, tài khoản và cấu hình của mỗi môi trường khác nhau, nên một spec thường chỉ đúng ở một vài nơi. Nếu chạy nhầm, nó fail ở bước 7 với một lỗi khó hiểu ("no row matches…"), và người phân loại lỗi mất cả buổi sáng.

Quy ước: dòng **đầu tiên** sau phần import của mỗi spec là

```ts
automatedOn('practice-test');
```

Nó là lời **khai báo** (cho người đọc: "spec này dành cho môi trường X") và là **cái chốt** (cho máy: chạy ở môi trường khác thì cả file fail **ngay**, với lời giải thích). Môi trường hiện tại đọc từ biến `E2E_ENV` ([kit-env-patience](#/syntax/kit-env-patience)). Ở nền tảng này chỉ có một môi trường: `practice-test`.

Cách nó làm việc: xem [kit-automated-on](#/syntax/kit-automated-on) (một `test.beforeAll` ném lỗi khi môi trường không nằm trong danh sách).

## Cú pháp

```ts
automatedOn('practice-test');                 // one environment
automatedOn('practice-test', 'staging');      // several
```

Đặt ở **cấp file**, ngoài mọi `test(...)`, ngay sau import.

## Ví dụ

```ts
/**
 * TC-9100 — A sales order is linked to its purchase order automatically.
 * Rule: ...
 * Out of scope: ...
 */
import { automatedOn, expect, test } from '@fixtures';

automatedOn('practice-test');

test('...', async ({ page }) => { /* ... */ });
```

Chạy với `E2E_ENV=staging`, mọi test của file fail với:

```text
This spec is automated for practice-test only, but E2E_ENV=staging.
```

## Lỗi hay gặp

- **Quên dòng này** → spec chạy ở môi trường không có dữ liệu của nó và fail ở một chỗ vô nghĩa.
- **Đặt trong `test(...)`** → `test.beforeAll` không được gọi bên trong một test; Playwright báo lỗi. Đặt ở cấp file.
- **Dùng `test.skip` thay vì fail**: skip làm báo cáo "xanh" trong khi không có gì được kiểm tra. Quy ước ở đây là **fail rõ ràng**: chạy nhầm môi trường là một lỗi cấu hình cần được thấy.
- **Viết sai tên môi trường** (`'practice_test'`) → mọi lần chạy đều fail. Tên phải đúng như `E2E_ENV` (so sánh chữ thường).
