# C4-13 — Tổng hợp: tìm đơn, thêm cột, đọc panel và feed, trả lại cả bộ lọc lẫn cột

Bài tổng hợp của module C4. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Đây là hình dạng của rất nhiều spec thật: *"tìm một đơn thoả điều kiện X, kiểm tra giá trị A trên panel và giá trị B mà chỉ feed mới có, rồi để mọi thứ y như cũ"*.

## Những gì bạn đã có

| Việc | Helper |
|---|---|
| Mở dashboard (spec đã làm sẵn) | `openDashboardGrid(page, 'keep', 'Sales Orders')` |
| Tìm và mở đơn theo điều kiện | `narrowToRow(page, 'Sales Orders', rules)` → `{ grid, restore }` |
| Đọc giá trị trên panel | `rowDetailValue(page, label)` |
| Cho feed gửi một attribute | `addGridColumn(page, grid, property)` + poll `captureFeedRows` |
| Dọn dẹp | `removeGridColumn` rồi `waitForGridBody`, và `restore()`, mỗi việc bọc trong `restoreQuietly` |
| Bằng chứng | `test.step` + `attachStepShot(page, n, name)` |

## Hai điều cần chú ý

1. **Không hard-code mã đơn để tìm.** Đề bài cho *điều kiện*: plant `A301`, stage `In Production`. Mã đơn là thứ bạn **đọc** từ panel (`Sales Order Number`), sau đó dùng nó để tìm hàng trong feed. Sau khi đọc thì vẫn được kiểm tra nó là `SO-10013`.
2. **Dọn dẹp theo thứ tự ngược và có điều kiện.** Cột thêm sau thì gỡ trước. Chỉ gỡ cột nếu nó **đã được thêm** (dùng một biến cờ như `columnAdded`). Chờ grid tải lại xong rồi mới trả bộ lọc.

```ts
const { grid, restore } = await narrowToRow(page, 'Sales Orders', ORDER_RULES);
let columnAdded = false;
try {
  // Step 1, Step 2 ...
} finally {
  if (columnAdded) await restoreQuietly(async () => { /* gỡ cột, chờ grid */ }, 'the column');
  await restoreQuietly(restore, 'the filter');
}
```

## Đề bài

1. **Step 1: find the order and read the panel**: thu hẹp bằng `ORDER_RULES`, đọc mã đơn từ panel (phải là `SO-10013`), kiểm tra `Customer` là `Fabrikam`, rồi `attachStepShot(page, 1, 'order found')`.
2. **Step 2: add the Linked Purchase Order column and read it from the feed**: thêm cột, poll feed tới khi hàng của đơn đó có `linked_purchase_order`, in `SO-10013: linked purchase order <giá trị>`, kiểm tra là `PO-20005`, rồi `attachStepShot(page, 2, …)`.
3. `finally`: gỡ cột (nếu đã thêm), chờ grid, rồi trả bộ lọc.

## Kiểm tra ẩn

- Đơn `SO-10013` đã được mở. Bộ lọc lúc thu hẹp giữ rule chung và thêm đúng hai rule.
- Cột đã được thêm, và cuối test **cả** bộ lọc lẫn layout cột đều y như ban đầu.
- Log có dòng purchase order. Có screenshot step 1 và step 2. Pass 2 lần liên tiếp.
