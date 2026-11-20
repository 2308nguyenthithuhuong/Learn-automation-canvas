# C6-06 — `findSeededOrder`: chờ đơn xuất hiện, rồi chắc chắn là ĐÚNG đơn

Ở C4 bạn đã dùng `narrowToRow` để thu hẹp bộ lọc dùng chung tới một hàng. Với đơn **vừa seed**, gọi nó một lần ngay sau `publishMessages` sẽ fail: enrichment chưa chạy xong, grid chưa có hàng nào khớp.

[C] `findSeededOrder(page, { dashboard, keyField, value, timeout })` (trong `@utils/orders`) làm đúng việc một người kiểm thử sẽ làm:

1. vào lại dashboard và thu hẹp bộ lọc tới đơn, **lặp lại** (`toPass`, mỗi 3 giây) cho tới khi có hàng — tối đa `timeout` (mặc định 90 s, bị giới hạn bởi `patience`);
2. đọc lại `keyField` trên details panel: nếu hàng mở ra **không phải** đơn của mình thì trả bộ lọc và throw;
3. trả về `{ grid, restore }` — `restore()` gỡ rule vừa thêm khỏi bộ lọc **dùng chung**.

```ts
const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: so });
try {
  expect(await rowDetailValue(page, 'Sales Order Number'), 'the grid opened another order').toBe(so);
  // ... các bước tiếp theo
} finally {
  await restoreQuietly(restore, `the Sales Orders filter narrowed to ${so}`);
}
```

Bộ lọc của grid được lưu **trên server** và **dùng chung** với người khác: bỏ quên rule thu hẹp là làm hỏng màn hình của đồng nghiệp. Vì vậy `restore()` luôn nằm trong `finally`, bọc bằng `restoreQuietly` để lỗi dọn dẹp không che mất lỗi thật.

## Đề bài

Ở bài này enrichment mất khoảng **45 giây** — lâu hơn khoảng retry 30 giây mà `narrowToRow` dành cho việc mở hàng.

1. Starter publish một đơn rồi gọi `narrowToRow` **một lần** ngay sau đó. Chạy thử để thấy thông điệp lỗi.
2. Thay bằng `findSeededOrder` trên dashboard **Sales Orders**, `keyField` = `Sales Order Number`.
3. Trong `try`: kiểm tra `Sales Order Number` trên panel đúng là đơn đã seed, và `Active Stage` là `Order Confirmed` (đơn được seed với số lượng đã xác nhận đầy đủ). Mỗi `expect` có message nêu nguyên nhân.
4. Trong `finally`: trả bộ lọc bằng `restoreQuietly(restore, ...)`.

## Kiểm tra ẩn

- Một hàng của grid *Sales Order Items* đã được mở.
- Sau khi chạy, bộ lọc dùng chung trở về đúng như lúc đầu (`Material Number Contains 1020`).
- Đúng một lần publish.
