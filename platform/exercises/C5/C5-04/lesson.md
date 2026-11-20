# C5-04 — waitForDialogForm: chờ form thay cho spinner

Ở C5-03 bạn đã tự chờ spinner biến mất. Framework gói việc đó thành một helper có thông điệp lỗi rõ ràng:

## [C] `waitForDialogForm(dialog, action, timeout = 15_000)` (`@utils/loading`)

Chờ cho tới khi `dialog` không còn `.action-layout__loading`. Nếu quá `timeout`, nó báo `the <action> dialog never finished loading its form`.

```ts
const dialog = actionDialog(page);
await waitForDialogForm(dialog, 'Add comment');
expect(await actionFormLabels(page)).toEqual(['Comment', 'Visible to customer']);
```

`openRowActionViaContextMenu` và `openRowAction` (C5-01/02) **đã gọi sẵn** helper này. Bài này tự mở action bằng tay để bạn thấy đúng chỗ cần chờ.

## Bẫy thứ hai: đọc không chờ

Có những lệnh **đọc ngay** những gì đang có và không auto-wait. Ví dụ `allInnerTexts()`, `count()`, `isVisible()`. `actionFormLabels` dùng `allInnerTexts()`, nên nếu gọi lúc spinner còn quay, nó trả về `[]` mà **không báo lỗi**. Assertion sau đó fail với "expected [...] received []". Nếu không biết vì sao, bạn sẽ nghĩ là form bị sai.

Quy tắc: trước một lệnh "đọc ngay", phải **chờ điều kiện** làm cho kết quả đọc có nghĩa.

## Đề bài

1. Chạy thử: assertion về nhãn form fail với `[]`.
2. Thêm `waitForDialogForm(dialog, 'Add comment')` ở chỗ TODO (import từ `@utils/loading`).
3. Phần còn lại đã có: điền comment `Checked by automation`, Submit, Yes, chờ toast.

## Kiểm tra ẩn

- Server lưu đúng **một** comment `Checked by automation` (không hiện cho khách hàng) trên `SO-10001`.
