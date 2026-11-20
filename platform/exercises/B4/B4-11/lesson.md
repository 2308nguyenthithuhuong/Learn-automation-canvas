# B4-11 — Tổng hợp: `expectAlert` và kiểm tra details panel

Đây là **bài tổng hợp** của module B4. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Trong các bộ test doanh nghiệp thật, việc "đơn này có alert X không" lặp lại ở hàng chục spec. Vì vậy người ta gói nó vào **một helper** để mọi spec kiểm tra alert theo cùng một cách, với cùng một thông điệp lỗi.

## Helper nhận locator

```ts
import type { Locator } from '@playwright/test';

async function expectAlert(alerts: Locator, code: string, severity: string): Promise<void> {
  const card = alerts.filter({ has: alerts.page().locator('.alert-card__code', { hasText: new RegExp(`^${code}$`) }) });
  await expect(card, `alert ${code} is not raised on the order`).toHaveCount(1);
  // …severity
}
```

- [A] `alerts: Locator` là danh sách thẻ alert. Helper không tự đi tìm trang, nên dùng lại được ở mọi màn hình có thẻ alert.
- Mã alert được so bằng regex **có neo** `^…$`, để `LATE01` không khớp nhầm `LATE011`.
- `toHaveCount(1)` khẳng định mã đó xuất hiện **đúng một lần**.

## Đề bài

Đơn `SO-10042` có alert **LATE01** (High) và **BLK07** (High). Panel tải chậm khoảng 0,6 giây, tab Alerts tải thêm khoảng 1,2 giây.

1. Viết `expectAlert(alerts, code, severity)`. Helper khẳng định thẻ có mã `code` xuất hiện đúng 1 lần, và `.alert-card__severity` của thẻ đó là `severity`.
2. Ở tab Details:
   - khẳng định header là `SO-10042` (điều kiện tiên quyết, `expect` thường);
   - khẳng định `Plant` là `A310`;
   - khẳng định `Quantity` là `250` bằng **`expect.soft`**.
3. Mở tab Alerts. Khẳng định tab đó có class `selected`, và có đúng **2** thẻ alert.
4. Gọi `expectAlert` cho `LATE01` và `BLK07`.
5. Khẳng định **không có** CNF05.

Mọi `expect` (kể cả trong helper và `expect.soft`) đều phải có **thông điệp nói điều gì hỏng**.

## Kiểm tra ẩn

- Luật: có helper `async function expectAlert`, được gọi cho `LATE01` và `BLK07`; có `expect.soft`; mọi `expect` đều có thông điệp (ít nhất 5 cái); không dùng `isVisible()` và `waitForTimeout`.
- Tab Alerts được mở.
- Pass 2 lần liên tiếp.
