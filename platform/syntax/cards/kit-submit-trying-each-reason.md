---
id: kit-submit-trying-each-reason
title: submitActionTryingEachReason — thử từng Reason cho tới khi server chấp nhận
cat: C
summary: Đọc các lựa chọn của dropdown Reason, xếp những lựa chọn ưu tiên lên đầu, rồi với từng cái: chọn, Submit, chờ hộp xác nhận HOẶC lỗi inline; được nhận thì bấm Yes và trả về Reason đã dùng.
related: kit-action-form, kit-submit-row-action, kit-row-action-dialog, pw-locator-or, pw-is-visible, array-filter, spread, for-of
---

## Là gì

Test case ghi "Reason: Tender". Nhưng **server** mới quyết định Reason nào hợp với đơn nào: ở app luyện tập, `Tender` bị từ chối với đơn số chẵn, `Stock Shortage` chỉ hợp với đơn đang Pending Confirmation. Khi bị từ chối, dialog **vẫn mở**, lỗi hiện trong `.action-layout__error`, và hộp xác nhận **không** hiện.

Nếu mục đích của test là "đánh dấu ưu tiên một đơn", việc chọn cứng `Tender` làm test fail vì một lý do **không liên quan**. Helper này thử lần lượt các Reason cho tới khi một cái được nhận.

## Cú pháp

```ts
import { submitActionTryingEachReason } from '@utils/grid';

const used: string = await submitActionTryingEachReason(
  page,
  preferredFirst: string[] = [],   // try these first (if the form offers them)
  label = 'Reason',                // the dropdown field to vary
);
```

## Bên trong — từng bước

1. `offered = await actionFormOptions(page, label)` ([actionFormOptions](#/syntax/kit-action-form)).
2. Thứ tự thử: `[...preferredFirst có trong offered, ...offered không nằm trong preferredFirst]`.
3. Với từng `reason`:
   1. `chooseActionFormValue(page, label, reason)`.
   2. Bấm Submit.
   3. Chờ **cái nào đến trước** ([`or`](#/syntax/pw-locator-or)): `modal-container.confirm-dialog` hoặc `.action-layout__error` **có chữ** (`filter({ hasText: /\S/ })` — khung lỗi rỗng không tính).
   4. Hộp xác nhận hiện ([isVisible](#/syntax/pw-is-visible)) → bấm Yes, chờ dialog đóng, `return reason`.
   5. Không → lỗi inline → sang Reason tiếp theo.
4. Hết danh sách → `throw new Error('No Reason was accepted — tried: …')`.

Lưu ý: helper **không** chờ toast hoàn tất. Nếu cần, kiểm tra toast/dữ liệu sau đó.

Phần sắp thứ tự — chạy được:

```ts try
const offered = ['Tender', 'Customer Escalation', 'Stock Shortage', 'Other'];
const preferredFirst = ['Stock Shortage', 'Urgent'];      // 'Urgent' is not offered: ignored
const order = [...preferredFirst.filter((p) => offered.includes(p)), ...offered.filter((o) => !preferredFirst.includes(o))];
console.log(order);   // [ 'Stock Shortage', 'Tender', 'Customer Escalation', 'Other' ]
```

## Ví dụ

```ts
await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
const reason = await submitActionTryingEachReason(page, ['Tender']);   // the case says Tender; others are fine too
console.log(`[spec] ${SO} prioritized with Reason=${reason}`);
await expect(page.locator('#toast-container'), 'prioritization never completed').toContainText(/has been applied to/, { timeout: 20_000 });
```

## Bẫy nó chặn giúp bạn

- **Reason bị server từ chối** vì quy tắc ngoài phạm vi test → thử cái khác.
- **Chờ hộp xác nhận mãi** khi đã bị từ chối → chờ "xác nhận HOẶC lỗi".
- **Khung lỗi rỗng có sẵn trong DOM** → chỉ tính khi có chữ.

## Lỗi hay gặp

- **Dùng khi chính Reason là điều cần kiểm** ("Tender bị từ chối với đơn chẵn") → khi đó phải chọn cứng và **khẳng định** lỗi inline.
- **Không ghi lại Reason đã dùng** → khi phân tích kết quả không biết đơn được ưu tiên vì lý do gì. Log hoặc đính vào bằng chứng.
- **Nhãn trường khác `Reason`** → truyền `label`.
