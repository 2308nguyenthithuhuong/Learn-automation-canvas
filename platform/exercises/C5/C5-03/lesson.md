# C5-03 — Debug: bấm Submit khi form còn đang tải

## Bối cảnh

Khi mở một action, dialog hiện **ngay**, nhưng phần thân chỉ là spinner `⏳ Loading form…` (`.action-layout__loading`). App đang tải định nghĩa form từ server. Trong lúc đó nút **Submit** đã nằm ở footer:

- nó **visible**;
- nó **enabled** (không bị disabled);
- bấm vào thì nó nhận click... và **không làm gì**.

Auto-wait của Playwright (B5) chờ phần tử visible, enabled và ổn định, nên nó thấy Submit "sẵn sàng" ngay lập tức. Playwright không biết rằng app còn một điều kiện nữa: **form phải tải xong**.

Hậu quả: spec bấm Submit, rồi chờ hộp xác nhận "Are you sure?". Hộp đó **không bao giờ** hiện, vì cú click đã bị bỏ qua.

## Cách đọc lỗi

Lỗi chỉ ra dòng `expect(confirm).toBeVisible()`. Đừng dừng ở đó. Hỏi tiếp: "tại sao Submit không làm gì?". Mở screenshot hoặc trace lúc fail và nhìn vào dialog: spinner vẫn còn, hay form đã hiện nhưng cú click xảy ra **trước** đó?

## Sửa

Chờ đúng điều kiện của app trước khi bấm, tức là chờ spinner biến mất:

```ts
await expect(dialog.locator('.action-layout__loading')).toHaveCount(0, { timeout: 15_000 });
await dialog.getByRole('button', { name: 'Submit' }).click();
```

Lưu ý: chờ `toBeEnabled()` không cứu được, vì Submit **luôn** enabled.

## Đề bài

1. Chạy spec, đọc lỗi và screenshot.
2. Thêm bước chờ spinner biến mất **trước** khi bấm Submit. Không dùng `waitForTimeout`.
3. Chưa dùng helper `waitForDialogForm` hay `openRowActionViaContextMenu`: bài sau mới học.

## Kiểm tra ẩn

- Action Remove prioritization của `SO-10004` được gửi **đúng một lần**.
- Server ghi nhận đúng một action đã chạy.
