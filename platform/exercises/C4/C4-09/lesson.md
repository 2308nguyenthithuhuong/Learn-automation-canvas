# C4-09 — openDashboardGrid: 'keep' hay một bộ rule

Mỗi spec dùng grid đều bắt đầu như nhau: đóng dialog còn sót, vào trang Dashboards, chọn đúng dashboard, tìm grid, đặt bộ lọc, chờ dữ liệu. Framework gom cả chuỗi đó vào một lệnh.

## [C] `openDashboardGrid(page, rules | 'keep', dashboard, gridName?)` (`@utils/grid`)

1. `dismissOpenDialogs` (C4-12).
2. Nếu chưa ở `/ops/dashboard` thì bấm link điều hướng cho tới khi URL đổi.
3. `selectDashboard(page, dashboard)` (C4-03).
4. Lấy grid: `soleGridWidget`, hoặc `widget(page, gridName)` nếu bạn đưa tên grid.
5. **Nếu `rules` là một mảng: `setGridFilter(page, grid, rules)`, tức là THAY bộ lọc.** Nếu là `'keep'`: không đụng vào bộ lọc.
6. Chờ grid có hàng hoặc báo rỗng, rồi trả về locator của grid.

Hai cách gọi khác nhau hoàn toàn:

```ts
await openDashboardGrid(page, 'keep', 'Sales Orders');                                  // giữ bộ lọc đang lưu
await openDashboardGrid(page, [{ property: 'Plant', value: ['C100'] }], 'Purchase Orders'); // THAY bộ lọc
```

> Bẫy: `[]` **không** có nghĩa là "không thêm gì". Nó nghĩa là "bộ lọc = không có rule nào", tức là **xoá** bộ lọc chung. Muốn giữ bộ lọc thì phải nói rõ `'keep'`.

Dạng "thay bộ lọc" chỉ an toàn trên grid mà **bạn** sở hữu bộ lọc, và phải trả lại trong `finally`. Ở bài này đó là "Purchase Order Items": bộ lọc ban đầu của nó rỗng, nên trả lại nghĩa là đặt về `[]`.

**Đo thời gian:** `Date.now()` trước và sau mỗi lần gọi. Lần vào bằng `'keep'` bỏ qua cả bước mở/lưu Advanced Filter.

## Đề bài

1. Bước 1 đang gọi `openDashboardGrid(page, [], 'Sales Orders')`. Chạy thử và đọc lỗi, rồi sửa thành `'keep'`.
2. TODO 1: vào `Purchase Orders` với rule `Plant` = `['C100']`, in thời gian, kiểm tra `out of 2`. Trong `finally`, trả bộ lọc của nó về `[]` bằng `setGridFilter` (bọc trong `restoreQuietly`).
3. TODO 2: vào lại `Sales Orders` bằng `'keep'`. In dòng `second entry ('keep'): <n> ms`, kiểm tra 20 hàng và bộ lọc vẫn có đúng 1 rule.

## Kiểm tra ẩn

- Bộ lọc chung của Sales Order Items không bị lưu lần nào, và không đổi.
- Bộ lọc Purchase Order Items đã được thay bằng `Plant Is C100`, rồi trở lại rỗng.
- Log có thời gian của lần vào thứ hai.
