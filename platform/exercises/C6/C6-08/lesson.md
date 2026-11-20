# C6-08 — `holdsFor`: kiểm tra "KHÔNG xảy ra" cho đúng

Nhiều yêu cầu nghiệp vụ là câu **phủ định**: *"đơn tạo 1 ngày trước **không** có cảnh báo quá hạn"*, *"sau khi gỡ liên kết, đơn **không** tự liên kết lại"*. Một assertion phủ định thông thường (`not.toBeVisible()`, một lần đọc rồi so sánh) **pass ngay ở lần đọc đầu** — nó chỉ chứng minh thay đổi *chưa* tới.

Một kiểm tra phủ định đúng cần ba thứ:

1. **Neo dương** (positive anchor): trước hết chứng minh ta đang nhìn đúng đơn, đúng trạng thái (ví dụ: đơn đang `Pending Confirmation` và có `PEND-CONF`). Không có neo, một panel trống cũng "không có cảnh báo".
2. **Cửa sổ đủ dài**: dài hơn thời điểm muộn nhất mà thay đổi có thể xảy ra.
3. **Đọc lại nhiều lần** trong cửa sổ, và mỗi lần đọc phải lấy dữ liệu **mới** (mở lại hàng, vì panel không tự làm mới).

[C] `holdsFor(page, ms, check, every = 500)` (trong `@utils/loading`) gọi `check()` liên tục trong `ms`; trả về `false` ngay khi `check()` trả `false`, `true` nếu nó đúng suốt cửa sổ.

```ts
const held = await holdsFor(page, 10_000, async () => {
  await openFirstRow(page, grid);          // mở lại: lấy dữ liệu mới
  await openDetailsTab(page, 'Alerts');
  const alerts = await readRowAlerts(page);
  return !alerts.some((a) => a.code === 'PEND-OVERDUE');
});
expect(held, 'PEND-OVERDUE appeared on an order created 1 day ago').toBe(true);
```

## Đề bài

Ở bài này liên kết đơn bán ↔ đơn mua hình thành khoảng **15 giây** sau khi đơn hiện lên.

**Test 1** — *PEND-OVERDUE không xuất hiện cho đơn tạo 1 ngày trước* (cảnh báo quá hạn chỉ có khi đơn chưa xác nhận từ 11 ngày trở lên):
1. Neo: `openOrderWhen` tới khi `Active Stage` = `Pending Confirmation` và có `PEND-CONF` (đã viết sẵn).
2. `holdsFor` **10 giây**, mỗi lần mở lại hàng và đọc Alerts; `expect(held).toBe(true)` với message.

**Test 2** — *cửa sổ phải bắt được một thay đổi tới muộn*: spec seed thêm một đơn mua cùng material/số lượng, nên `NO-SUPPLY` **sẽ** biến mất khoảng giây thứ 15.
1. Neo: đơn `Order Confirmed`, có `NO-SUPPLY` (đã viết sẵn).
2. `holdsFor` một cửa sổ **đủ dài** (ví dụ 30 giây) với check "`NO-SUPPLY` vẫn còn"; khẳng định `held` là **`false`** — cửa sổ đã bắt được thay đổi.

Starter dùng cửa sổ 2 giây và không mở lại hàng. Chạy thử để thấy test 2 kết luận sai.

## Kiểm tra ẩn

- Cả hai test chạy; hàng được mở lại nhiều lần trong các cửa sổ.
- Bộ lọc dùng chung trở về như lúc đầu.
- Luật: `holdsFor` ở cả hai test, check có `openFirstRow`, không `waitForTimeout`.
