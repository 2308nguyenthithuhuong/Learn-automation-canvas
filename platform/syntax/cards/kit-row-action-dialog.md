---
id: kit-row-action-dialog
title: openRowActionViaContextMenu / openRowAction / actionDialog / waitForDialogForm — mở form của một row action
cat: C
summary: Mở một action của hàng (qua chuột phải → Show Actions, hoặc qua nút Actions của details panel), chọn #Action_<id> và chờ form thật thay cho spinner; actionDialog trả về locator của dialog đang mở.
related: kit-open-row-context-actions, kit-action-form, kit-submit-row-action, kit-row-action-ids, kit-row-detail-value, pw-locator, pw-css-selectors, pw-to-have-count
---

## Là gì

Trên Ops app, mọi thay đổi đơn hàng (đánh dấu ưu tiên, thêm comment, đổi ngày giao) là một **row action** (hành động trên hàng). Đường đi gồm hai modal khác nhau:

1. **Menu action** — `modal-container:has(.action-select)`: danh sách nút `button#Action_<id>` (ví dụ `#Action_mark_prioritized`) cho những action role hiện tại được phép.
2. **Dialog action** — `modal-container:has(.action-layout)`: form của action đã chọn. Trong `formDelayMs` (~600 ms) đầu, dialog hiện một **spinner** (`.action-layout__loading`), và nút Submit **đã hiển thị nhưng bấm không có tác dụng**.

Các helper ở đây đưa bạn tới bước 2 **với form đã sẵn sàng**.

## Cú pháp

```ts
import { actionDialog, openRowActionViaContextMenu, openRowAction } from '@utils/grid';
import { waitForDialogForm } from '@utils/loading';

actionDialog(page): Locator                                        // the open action DIALOG (not the menu)
await openRowActionViaContextMenu(page, grid, '#Action_<id>', row = 0);
const key: string = await openRowAction(page, grid, { action: '#Action_<id>', keyField: 'Sales Order Number' });
await waitForDialogForm(dialog: Locator, action: string, timeout = 15_000);
```

## Bên trong — từng bước

**`actionDialog(page)`** = `page.locator('modal-container:has(.action-layout)')` — CSS `:has(...)` chọn modal **chứa** phần tử `.action-layout` ([CSS selectors](#/syntax/pw-css-selectors)). Phân biệt với menu (`:has(.action-select)`).

**`openRowActionViaContextMenu(page, scope, action, row = 0)`**:
1. [`openRowContextActions(page, scope, row)`](#/syntax/kit-open-row-context-actions) — chuột phải theo toạ độ hàng `row`, bấm "Show Actions", chờ menu (có thử lại).
2. `page.locator('modal-container:has(.action-select)').locator(action).click()` — `action` là **CSS selector** (`'#Action_add_comment'`), không phải nhãn.
3. Chờ `actionDialog(page)` hiển thị.
4. `waitForDialogForm(actionDialog(page), action)`.

**`openRowAction(page, scope, { action, keyField })`** — đường thứ hai, qua panel:
1. [`openFirstRow`](#/syntax/kit-open-grid-row).
2. `key = await rowDetailValue(page, keyField)` ([rowDetailValue](#/syntax/kit-row-detail-value)) — nhớ khoá của hàng **trước khi** làm gì, để thông điệp và kiểm tra sau biết đơn nào.
3. Bấm nút "Actions" trong details panel → chọn `action` trong menu.
4. `waitForDialogForm(...)`, trả `key`.

**`waitForDialogForm(dialog, action, timeout)`** — [`expect(dialog.locator('.action-layout__loading')).toHaveCount(0)`](#/syntax/pw-to-have-count) với thông điệp `the <action> dialog never finished loading its form`.

## Ví dụ

```ts
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: SO }]);
try {
  await openRowActionViaContextMenu(page, grid, '#Action_add_comment');
  expect(await actionFormLabels(page), 'add_comment form fields').toEqual(['Comment', 'Visible to customer']);
  await fillActionFormField(page, 'Comment', `checked by run ${RUN}`);
  await submitRowAction(page, /Add comment has been applied to/);
} finally {
  await restoreQuietly(restore, `the filter narrowed to ${SO}`);
}

// Through the panel, keeping the key for messages:
const order = await openRowAction(page, grid, { action: '#Action_mark_prioritized', keyField: 'Sales Order Number' });
```

## Bẫy nó chặn giúp bạn

- **Submit bấm được nhưng không làm gì** trong lúc spinner → chờ form thật.
- **Menu và dialog là hai modal khác nhau** → `actionDialog` chọn đúng cái chứa form.
- **Context menu bị vẽ lại khi grid repaint** → `openRowContextActions` click "Show Actions" bên trong vòng thử lại.

## Lỗi hay gặp

- **Truyền nhãn thay vì selector**: `'Mark Prioritized'` → không khớp gì. Viết `'#Action_mark_prioritized'`.
- **Action không có trong menu** (role không được phép, ví dụ `change_delivery_date` với Planner) → click chờ tới hết giờ. Kiểm tra trước bằng [rowActionIds](#/syntax/kit-row-action-ids).
- **Mở action trên hàng 0 của grid chưa thu hẹp** → hành động lên đơn của người khác. Thu hẹp trước ([narrowToRow](#/syntax/kit-narrow-to-row)).
- **Điền form ngay sau click action** (tự viết, không chờ spinner) → `fill` vào ô chưa tồn tại hoặc bị thay thế.
