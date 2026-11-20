# C5-08 — submitRowAction: gửi, xác nhận, chờ đúng toast của mình

Ở C5-07 bạn đã tự sửa lỗi "toast cũ trả lời thay". Bản sửa gồm ba ý: chờ toast cũ biến mất, xác nhận Yes, rồi chờ toast **nêu tên** đúng action và đơn. Framework gói cả ba vào một helper.

## [C] `submitRowAction(page, toast: RegExp)` (`@utils/grid`)

1. Chờ `#toast-container > *` về **0**. Nếu toast cũ còn quá 15 giây thì fail: `old toasts are still on screen`.
2. Bấm **Submit** của action dialog.
3. `confirmActionSubmit(page)`: chờ "Are you sure?" rồi bấm Yes.
4. Chờ `#toast-container` chứa `toast` (tối đa 20 giây). Nếu không thì fail: `the action never reported completion`.

```ts
await openRowActionViaContextMenu(page, grid, '#Action_add_comment', 0);
await fillActionFormField(page, 'Comment', 'Delivery confirmed with the warehouse');
await submitRowAction(page, /Add comment has been applied to SO-10001/);
```

Regex vẫn phải **cụ thể**. Helper chỉ dọn toast cũ, còn chọn toast nào để chờ là việc của bạn. `/has been applied/` vẫn có thể khớp nhầm, ví dụ khi app hiện toast "applied" của một job nền khác.

> Vì sao helper nhận một `RegExp`? Vì toast thường có phần thay đổi (tên đơn, số lượng). Regex cho phép viết `/has been applied to SO-1000\d/` khi cần.

## Đề bài

Hai bước đã mở action Add comment và điền Comment. Mỗi bước chỉ còn thiếu phần gửi đi.

1. TODO 1: `submitRowAction` với regex nêu tên **SO-10001**.
2. TODO 2: `submitRowAction` với regex nêu tên **SO-10003** (hàng 2).

Chạy thử bản chưa sửa: bước 2 fail vì dialog của bước 1 vẫn mở và che grid. Đây là thêm một lý do để mỗi bước luôn **kết thúc** action của nó.

## Kiểm tra ẩn

- Server lưu đúng hai comment, trên `SO-10001` và `SO-10003`.
- Cả hai action Add comment đều chạy xong.
