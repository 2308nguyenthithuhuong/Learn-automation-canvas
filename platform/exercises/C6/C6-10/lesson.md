# C6-10 — Tổng hợp: đơn chưa xác nhận 20 ngày có đủ hai cảnh báo

Bài cuối của module ghép mọi thứ lại thành một spec theo đúng hình dạng các spec "về cảnh báo" trong bộ test doanh nghiệp thật.

## Test case (đề bài)

**Test case TC-6100 — Đơn chưa xác nhận quá 10 ngày có cảnh báo quá hạn**

*Rule:* một sales order có `confirmedQuantity = 0` nằm ở giai đoạn `Pending Confirmation` và có cảnh báo `PEND-CONF` (Info, "Pending confirmation"); nếu nó được tạo từ **11 ngày trở lên** thì có thêm `PEND-OVERDUE` (Medium, "Pending confirmation is overdue").

*Dữ liệu:* một sales order chưa xác nhận, tạo 20 ngày trước (seed trong `beforeAll`, bỏ qua khi đã seed).

| Step | Hành động | Kết quả mong đợi |
|---|---|---|
| 1 | Mở dashboard **Sales Orders**, tìm đơn đã seed | Đơn hiện ra, `Active Stage` = `Pending Confirmation`, có `PEND-CONF` và `PEND-OVERDUE` |
| 2 | Mở tab **Alerts** của đơn | `PEND-CONF` và `PEND-OVERDUE` có đúng mức độ và nội dung |
| 3 | Mở tab **Details** | `Confirmed Quantity` = `0` |

## Yêu cầu khi viết spec

- `automatedOn('practice-test')`; mã đơn `${RUN}1SOTST` với `RUN = runStamp(...)`.
- `beforeAll`: `if (seededAlready(RUN)) return;` → `publishMessages` → `markSeeded(RUN)`. Dùng builder `salesOrder({ ..., confirmedQuantity: 0, createdDaysAgo: 20 })`.
- `test.setTimeout` lớn hơn tổng các lần chờ bên trong.
- Bước 1: `openOrderWhen(page, target, ready, what)` với `ready` = đúng giai đoạn **và** `has('PEND-CONF', 'PEND-OVERDUE')`. Giữ `restore` và gọi nó trong `finally` bằng `restoreQuietly`.
- Bước 2: `expectAlert` cho **từng** cảnh báo (hai lần).
- Bước 3: nhớ rằng `openOrderWhen` để panel ở tab Alerts — mở lại tab **Details** trước khi đọc giá trị.
- Mỗi step là một `test.step`, kết thúc bằng `attachStepShot(page, <số step>, '<mô tả>')`.
- Cuối test: `expect(significant(problems.pageErrors), ...).toEqual([])`.

## Kiểm tra ẩn

- Đúng **một** lần publish (một message).
- Đơn được mở trên grid *Sales Order Items*; bộ lọc dùng chung được trả lại như lúc đầu.
- Có bằng chứng `step-1 — …`, `step-2 — …`, `step-3 — …`.
- Các luật của convention (xem kết quả kiểm tra luật).
- Phải pass **2 lần liên tiếp**.
