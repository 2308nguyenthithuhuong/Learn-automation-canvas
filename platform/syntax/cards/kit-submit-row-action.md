---
id: kit-submit-row-action
title: submitRowAction / confirmActionSubmit — gửi action, xác nhận "Yes", và chờ toast HOÀN TẤT
cat: C
summary: Chờ các toast cũ biến mất, bấm Submit, trả lời hộp xác nhận bằng Yes, rồi chờ toast hoàn tất khớp regex của bạn — vì action chạy nền và toast "validated" đầu tiên chưa có nghĩa là xong.
related: kit-row-action-dialog, kit-action-form, kit-submit-trying-each-reason, kit-panel-when, pw-to-have-count, pw-to-have-text, regexp, conv-failure-messages
---

## Là gì

Bấm Submit trên Ops app **chưa làm gì cả**: một hộp xác nhận `Are you sure?` (Yes/No) hiện ra. Bấm Yes, action được đưa vào **chạy nền** (background job):

1. Toast thứ nhất: *"The action has been validated…"* — mới chỉ là đã nhận.
2. Sau `actionDelayMs` (~1,5 s): toast *"<Nhãn action> has been applied to <khoá>"* — bây giờ mới **xong**.

Mỗi toast sống ~4 s. **`submitRowAction`** đi hết chuỗi này và chỉ trả về khi toast **hoàn tất** của bạn xuất hiện.

## Cú pháp

```ts
import { submitRowAction, confirmActionSubmit } from '@utils/grid';

await submitRowAction(page, toast: RegExp);   // e.g. /Mark as prioritized has been applied to SO-10004/
await confirmActionSubmit(page);              // only the "Yes" step, if you click Submit yourself
```

## Bên trong — từng bước

**`confirmActionSubmit(page)`**: chờ `modal-container.confirm-dialog` hiển thị, bấm nút "Yes".

**`submitRowAction(page, toast)`**:
1. [`expect(page.locator('#toast-container > *')).toHaveCount(0, { timeout: 15_000 })`](#/syntax/pw-to-have-count) — thông điệp *old toasts are still on screen*. Một toast còn sót từ action **trước** có thể khớp regex và "trả lời" cho action này.
2. Bấm "Submit" trong [actionDialog](#/syntax/kit-row-action-dialog).
3. `confirmActionSubmit(page)`.
4. [`expect(page.locator('#toast-container')).toContainText(toast, { timeout: 20_000 })`](#/syntax/pw-to-have-text) — thông điệp *the action never reported completion*.

```ts try
const toasts = ['The action has been validated and will run shortly', 'Mark as prioritized has been applied to SO-10004'];
const done = /has been applied to SO-10004/;
console.log(toasts.map((t) => done.test(t)));             // [ false, true ]
const tooLoose = /Mark as prioritized/;
console.log(tooLoose.test('Mark as prioritized was rejected'));   // true — a loose regex accepts a failure
```

## Ví dụ

```ts
await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
await chooseActionFormValue(page, 'Reason', 'Customer Escalation');
await submitRowAction(page, new RegExp(`Mark as prioritized has been applied to ${SO}`));
// The action is done on the server — the panel still shows the OLD data: re-open to see it.
await panelWhen(page, grid, (v) => v['Is Prioritized'] === 'Yes', `${SO} is not shown prioritized yet`);
```

## Bẫy nó chặn giúp bạn

- **Toast cũ trả lời thay** cho action mới → chờ khay toast trống trước.
- **Toast "validated" bị tưởng là xong** → chỉ chấp nhận toast bạn mô tả.
- **Quên hộp xác nhận** → action không bao giờ chạy.

## Lỗi hay gặp

- **Regex quá lỏng** (`/Mark as prioritized/`) → khớp cả toast xác nhận ban đầu hay một toast lỗi. Viết phần "has been applied to <khoá>".
- **Kiểm tra dữ liệu ngay sau toast trên panel đang mở** → panel không tự làm mới. Mở lại hàng ([panelWhen](#/syntax/kit-panel-when)).
- **Server từ chối form** (lỗi inline `.action-layout__error`) → không có hộp xác nhận; helper fail ở bước Yes. Nếu sự từ chối phụ thuộc lựa chọn (Reason), dùng [submitActionTryingEachReason](#/syntax/kit-submit-trying-each-reason).
- **Hai action liên tiếp** → lần hai chờ toast cũ hết (tới 15 s); đừng tính thiếu thời gian này vào ngân sách.
