---
id: kit-dismiss-open-dialogs
title: dismissOpenDialogs — đóng mọi modal còn sót, không bao giờ ném lỗi
cat: C
summary: Bấm nút đóng của modal trên cùng, lặp tối đa 4 lần, nuốt mọi lỗi; gọi nó ở đầu mỗi bước dọn dẹp để một dialog bị bỏ dở không chặn các click tiếp theo.
related: kit-restore-quietly, conv-cleanup-finally, kit-narrow-to-row, kit-open-dashboard-grid, pw-click, pw-reading-errors, for-loop, promise
---

## Là gì

Modal (hộp thoại nổi) của Ops app nằm trên một lớp **nền phủ kín trang** (backdrop). Khi modal còn mở, mọi click vào phần còn lại của trang **rơi vào lớp nền**, và Playwright báo:

```
<div class="backdrop">…</div> intercepts pointer events
```

Chuyện này thường xảy ra **sau một bước fail**: bước đó mở một dialog rồi dừng giữa chừng. Bước dọn dẹp sau (gỡ filter, bỏ cột) không click được gì, và lỗi hiện ra ở bước dọn dẹp — che mất nguyên nhân thật. **`dismissOpenDialogs`** dọn đường trước.

## Cú pháp

```ts
import { dismissOpenDialogs } from '@utils/grid';

await dismissOpenDialogs(page);   // never throws
```

## Bên trong — từng bước

1. Lặp tối đa **4 lần** (modal có thể chồng lên nhau: menu Actions → dialog → hộp xác nhận).
2. `close = page.locator('modal-container button.close').last()` — nút ✕ của modal **trên cùng** (modal mở sau nằm cuối DOM).
3. `close.count()` bằng 0 → không còn modal, `return`.
4. `close.click({ timeout: 2_000 }).catch(() => {})` — click hỏng (modal đang tự đóng, bị che) thì bỏ qua; lần lặp sau sẽ xem lại.

`.catch(() => {})` biến một Promise bị từ chối thành Promise thành công → hàm **không bao giờ throw**. Đó là điều kiện để dùng nó an toàn trong `finally`.

## Ví dụ

```ts
try {
  await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
  await submitActionTryingEachReason(page, ['Customer Escalation']);   // may fail with the dialog still open
} finally {
  await restoreQuietly(async () => {
    await dismissOpenDialogs(page);                 // clear the way first
    await removeGridFilterRules(page, grid, added);
  }, 'the Sales Orders filter');
}
```

## Bẫy nó chặn giúp bạn

- **"intercepts pointer events"** ở bước dọn dẹp vì dialog của bước trước còn mở.
- **Modal chồng nhau** — đóng từ trên xuống, nhiều lần.
- **Lỗi trong khi đóng** không che lỗi thật của test.

## Lỗi hay gặp

- **Dùng nó thay cho một assertion**: nó không kiểm tra gì. Nếu dialog *phải* đã đóng (ví dụ sau Submit), hãy `await expect(actionDialog(page)).toHaveCount(0)`.
- **Gọi giữa luồng chính để "cho chắc"** → có thể đóng mất một dialog bạn đang cần. Dùng ở đầu dọn dẹp hoặc đầu một bước điều hướng mới.
- **Modal không có `button.close`** (hộp xác nhận Yes/No) → helper không đóng được; trả lời nó (No) hoặc tải lại trang.
