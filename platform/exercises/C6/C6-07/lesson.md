# C6-07 — `stateWhen` / `openOrderWhen`: đọc Details + Alerts trong cùng một vòng

Sau khi đơn xuất hiện, backend vẫn **tiếp tục tính toán**: mỗi "pass" (khoảng 1 giây ở bài này) nó tính lại giai đoạn, liên kết và cảnh báo. Một đơn bán và một đơn mua có **cùng material và cùng số lượng** sẽ được tự liên kết sau một lúc; khi đó:

- trường `Linked Purchase Order` (section *Supply* của details panel) = số đơn mua;
- cảnh báo `NO-SUPPLY` ("No supply is linked to the sales order") **biến mất**.

Details panel **không tự làm mới**. Muốn thấy trạng thái mới phải **mở lại hàng**. Và một trạng thái gồm hai mảnh (giá trị + cảnh báo) phải được đọc **trong cùng một lần mở**.

[C] `stateWhen(page, grid, ready, what, timeout?)` làm vòng lặp đó: mở lại hàng đầu → đọc tab Details → đọc tab Alerts → `ready({ values, alerts })`? → nếu chưa, thử lại sau 2 giây. Lỗi khi hết giờ nêu `what` cùng giai đoạn và cảnh báo đang thấy.

[C] `openOrderWhen(page, { dashboard, keyField, order }, ready, what)` = `findSeededOrder` + `stateWhen`, trả về `{ values, alerts, grid, restore }`. Bạn giữ `restore` và gọi nó trong `finally`.

```ts
const order = await openOrderWhen(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: so },
  (s) => s.values['Active Stage'] === 'Order Confirmed' && has('NO-SUPPLY')(s.alerts),
  `${so} is not confirmed with NO-SUPPLY yet`);
try {
  // order.values, order.alerts
} finally {
  await restoreQuietly(order.restore, `the Sales Orders filter narrowed to ${so}`);
}
```

[C] `has(...codes)` tạo một điều kiện "tất cả các mã này đều có trên tab"; `expectNoAlert(alerts, codes, order)` khẳng định không mã nào còn trên tab.

## Đề bài

Spec seed một đơn mua `PO` và một đơn bán `SO` cùng material/số lượng. Ở bài này liên kết hình thành khoảng **12 giây** sau khi đơn xuất hiện.

1. Starter tìm đơn rồi đọc `Linked Purchase Order` **một lần**. Chạy thử: nó thấy chuỗi rỗng.
2. Thay bằng `openOrderWhen` với `ready`: `Linked Purchase Order` bằng `PO` **và** không còn `NO-SUPPLY`.
3. Trong `try`: `expect` giá trị `Linked Purchase Order` (có message) và `expectNoAlert(order.alerts, ['NO-SUPPLY'], SO)`.
4. Trong `finally`: `restoreQuietly(order.restore, ...)`.

## Kiểm tra ẩn

- Hàng được mở lại nhiều lần trong lúc chờ.
- Bộ lọc dùng chung trở về như lúc đầu.
