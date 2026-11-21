---
id: kit-action-form
title: actionFormLabels / fillActionFormField / chooseActionFormValue / tickActionFormCheckbox / actionFormOptions — điền form của action theo nhãn
cat: C
summary: Đọc danh sách nhãn trường, gõ vào ô văn bản/ngày, chọn một mục dropdown, tick checkbox và liệt kê các lựa chọn của dropdown — tất cả tìm trường bằng thuộc tính data-label của .action-field trong dialog đang mở.
related: kit-row-action-dialog, kit-submit-row-action, kit-submit-trying-each-reason, pw-fill, pw-check, pw-to-have-text, pw-css-selectors, regexp-replace
---

## Là gì

Form của mỗi action là một chuỗi **trường** (field), mỗi trường là một `.action-field` có thuộc tính `data-label="<nhãn>"`: ô văn bản (Comment), ô ngày dạng chữ `YYYY-MM-DD` (New Requested Date), dropdown (Reason), checkbox (Visible to customer). Các helper này cho bạn thao tác trường **theo nhãn** như test case viết, không cần nhớ selector.

Tất cả làm việc trong [actionDialog](#/syntax/kit-row-action-dialog) — dialog phải đã mở **và đã hết spinner**.

## Cú pháp

```ts
import { actionFormLabels, fillActionFormField, chooseActionFormValue, tickActionFormCheckbox, actionFormOptions } from '@utils/grid';

const labels: string[] = await actionFormLabels(page);                       // ['Reason', ...] in order, '*' removed
await fillActionFormField(page, 'New Requested Date', '2031-03-15');         // text / date input
await chooseActionFormValue(page, 'Reason', 'Customer Escalation');          // dropdown
await tickActionFormCheckbox(page, 'Visible to customer');                   // checkbox
const options: string[] = await actionFormOptions(page, 'Reason');           // opens AND closes the dropdown
```

## Bên trong — từng bước

Trường được tìm bằng `actionDialog(page).locator(\`.action-field[data-label="${label}"]\`)` — [selector thuộc tính CSS](#/syntax/pw-css-selectors), khớp **chính xác** nhãn.

- **`actionFormLabels`**: `actionDialog(page).locator('.action-field > label').allInnerTexts()`, bỏ dấu `*` (trường bắt buộc) ở cuối bằng `replace(/\s*\*$/, '')`, cắt khoảng trắng.
- **`fillActionFormField`**: `field.locator('input[type="text"]').fill(value)` ([fill](#/syntax/pw-fill)).
- **`chooseActionFormValue`**: click `button.dropdown-toggle` của trường → click `.dropdown-item` khớp **chính xác** (`^…$`) → [`expect(toggle).toHaveText(value)`](#/syntax/pw-to-have-text): chứng minh lựa chọn đã được nhận.
- **`tickActionFormCheckbox`**: `field.getByRole('checkbox').check()` ([check](#/syntax/pw-check) — chờ ô thật sự được tick).
- **`actionFormOptions`**: mở dropdown, đọc chữ mọi `.dropdown-item`, **đóng lại** bằng cách bấm toggle lần nữa, trả mảng.

```ts try
const raw = ['Reason *', 'Comment', ' New Requested Date * '];
console.log(raw.map((t) => t.replace(/\s*\*$/, '').trim()));   // [ 'Reason', 'Comment', 'New Requested Date' ]
```

## Ví dụ

```ts
await openRowActionViaContextMenu(page, grid, '#Action_change_delivery_date');
expect(await actionFormLabels(page), 'change_delivery_date fields').toEqual(['New Requested Date', 'Reason']);
await fillActionFormField(page, 'New Requested Date', '2031-03-15');
expect(await actionFormOptions(page, 'Reason'), 'reasons offered').toContain('Customer request');
await chooseActionFormValue(page, 'Reason', 'Customer request');
await submitRowAction(page, /has been applied to/);
```

## Bẫy nó chặn giúp bạn

- **Dropdown "đã chọn" mà chưa nhận** → kiểm tra nhãn toggle sau khi chọn.
- **Mục gần giống** (`Other` vs `Other reason`) → khớp chính xác.
- **Dropdown để mở che nút Submit** → `actionFormOptions` tự đóng.
- **Dấu `*` bắt buộc** làm so sánh nhãn hỏng → đã bỏ.

## Lỗi hay gặp

- **Nhãn sai một ký tự / hoa thường** → selector không khớp, `fill` chờ tới hết giờ. Gọi `actionFormLabels` để xem nhãn thật.
- **Điền ngày sai định dạng** (`15/03/2031`) → server từ chối. Ô ngày của form này là **chữ** `YYYY-MM-DD`.
- **Chọn cứng một Reason** mà server có thể từ chối cho đơn này → dùng [submitActionTryingEachReason](#/syntax/kit-submit-trying-each-reason).
- **Gọi trước khi form hết spinner** (nếu tự mở dialog) → dùng `waitForDialogForm`.
