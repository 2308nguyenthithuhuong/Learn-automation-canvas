# C5-06 — confirmActionSubmit: trả lời "Are you sure?"

Khi bạn bấm Submit, app làm hai việc theo thứ tự:

1. Gửi form lên server để **kiểm tra** (validate). Nếu bị từ chối, lỗi hiện ngay trong dialog (`.action-layout__error`) và dừng ở đó.
2. Nếu hợp lệ, app mở một **modal thứ hai** nằm chồng lên: `modal-container.confirm-dialog`, tiêu đề "Are you sure?", có hai nút **No** và **Yes**.
   - **No**: đóng hộp xác nhận. Action dialog **vẫn mở**, chưa có gì chạy.
   - **Yes**: action được gửi đi chạy nền. Dialog đóng, toast "The action has been validated…" hiện ra, và khi xong thì có toast "<action> has been applied to <đơn>".

Hộp xác nhận **không nằm trong** action dialog. Tìm nút Yes trong `actionDialog(page)` sẽ không thấy gì.

## [C] `confirmActionSubmit(page)` (`@utils/grid`)

Chờ hộp xác nhận hiện, rồi bấm **Yes** trong đó.

```ts
await actionDialog(page).getByRole('button', { name: 'Submit' }).click();
await confirmActionSubmit(page);
await expect(page.locator('#toast-container')).toContainText('Mark as prioritized has been applied to SO-10002', { timeout: 15_000 });
```

Toast hoàn tất chỉ hiện **sau khi** việc chạy nền xong (khoảng 1 giây ở bài này), nên cần timeout dài hơn 5 giây mặc định.

## Đề bài

Spec đã mở "Mark as prioritized" trên hàng 1 (`SO-10002`) và chọn Reason `Customer Escalation`.

1. TODO 1, bước "No…": Submit, kiểm tra hộp xác nhận hiện ra, bấm **No**, rồi kiểm tra hộp xác nhận đã đóng và action dialog vẫn mở.
2. TODO 2, bước "Yes…": sau Submit, gọi `confirmActionSubmit(page)`, rồi kiểm tra action dialog đã đóng. Toast đã có sẵn.

## Kiểm tra ẩn

- Action được gửi **đúng một lần**. Lần trả lời No không gửi gì.
- Server chạy đúng một action Mark as prioritized trên `SO-10002` với Reason `Customer Escalation`.
