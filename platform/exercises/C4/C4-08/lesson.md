# C4-08 — narrowToRow và restore trong finally

Việc hay gặp nhất trên grid là: **tìm đúng một đơn và mở nó**. Trên canvas grid thì không "tìm theo chữ" được. Cách làm là **thu hẹp bộ lọc** tới khi đơn cần tìm thành hàng đầu tiên, mở hàng đó, xong việc thì trả bộ lọc về như cũ.

## [C] `narrowToRow(page, dashboard, rules)` (`@utils/grid`)

1. Tìm grid duy nhất của dashboard (`soleGridWidget`).
2. `addGridFilterRules`: chỉ **thêm** rule, rule chung giữ nguyên.
3. Mở hàng đầu tiên (`openFirstRow`). Nếu không có hàng nào: tự gỡ rule rồi báo `no row on "<dashboard>" matches <rules>`.
4. Trả về `{ grid, restore }`. `restore()` đóng các dialog còn mở và gỡ **đúng** các rule đã thêm.

`narrowToRow` **không tự điều hướng**: dashboard phải đang hiện sẵn. Ở bài này spec mở thẳng URL của dashboard. Trong các bài sau, bạn sẽ mở trước bằng `openDashboardGrid(page, 'keep', 'Sales Orders')`.

```ts
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10007' }]);
try {
  expect(await rowDetailValue(page, 'Customer')).toBe('Contoso');
} finally {
  await restoreQuietly(restore, 'the Sales Order Items filter');
}
```

> Hàm `restore` được **trả về** để bạn gọi sau. Đây là closure (A3): nó nhớ grid và danh sách rule đã thêm. Gọi nó ở đâu là quyết định của bạn, và chỗ đúng là `finally`.

Vì sao phải là `finally`? Nếu một `expect` fail, các dòng sau nó **không chạy**. `restore()` đặt ở cuối test sẽ bị bỏ qua đúng vào lúc cần nó nhất. Khi đó bộ lọc chung kẹt lại rule `SO-10007` và đội khác chỉ còn thấy một hàng.

## Đề bài

Spec hiện tại thu hẹp tới `SO-10007` và kiểm tra panel, nhưng **không bao giờ** trả bộ lọc lại.

1. Bọc các kiểm tra trong `try { … } finally { … }`.
2. Trong `finally`, gọi `restoreQuietly(restore, 'the Sales Order Items filter')`.

## Kiểm tra ẩn

- Hàng `SO-10007` của Sales Order Items đã được mở.
- Cuối test, bộ lọc trên server như ban đầu.
