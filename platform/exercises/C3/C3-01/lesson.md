# C3-01 — `rowDetailValue`: canvas không có chữ, panel thì có

Ở C2 bạn đã **mở** được đúng hàng của canvas grid. Câu hỏi tiếp theo là: hàng đó chứa **giá trị** gì?

Canvas chỉ là pixel. `canvas.textContent()` trả về chuỗi rỗng vì chữ trên canvas được **vẽ** ra chứ không phải là text trong DOM. Khi double-click một hàng, app mở **details panel** `.details-panel`. Đây là nơi **duy nhất** giá trị của hàng là DOM thật:

```html
<div class="details-panel">
  <div class="details-panel__header"><span>SO-10004</span></div>
  …
  <div class="panel card">
    <button class="accordion-toggle">General Information</button>
    <table>
      <tr><th>Sales Order Number</th><td>SO-10004</td></tr>
      <tr><th>Customer</th><td>Tailspin</td></tr>
      …
```

Panel tải **sau** khi tiêu đề đã đổi (ở bài này là 1,5 giây). Lúc đó phần thân còn là skeleton.

## [C] `rowDetailValue(page, label)`

Trong `@utils/grid`:

- chờ panel có ít nhất một dòng `tr`;
- đọc mọi cặp `th` → `td` (C3-02 sẽ xem kỹ cách nó đọc);
- trả về giá trị của `label`. Nếu panel **không có** nhãn đó thì throw kèm danh sách nhãn panel đang có.

```ts
await openGridRow(page, grid, 3);
const stage = await rowDetailValue(page, 'Active Stage');
```

## Đề bài

Dashboard mặc định của Super Role là **My Overview**, gồm grid `SO` với 24 đơn, sắp từ `SO-10001` (hàng 0).

1. Mở hàng 3 bằng `openGridRow`.
2. Đọc `Customer` bằng `rowDetailValue`, in ra đúng dạng `SO-10004 customer: <customer>`.
3. Kiểm tra `Active Stage` của đơn là `In Transit`.

File mẫu đang đọc chữ từ canvas. Chạy thử để thấy nó trả về gì.

## Kiểm tra ẩn

- Hàng SO-10004 được mở; log có `SO-10004 customer: Tailspin`.
- Không đọc chữ từ canvas.
