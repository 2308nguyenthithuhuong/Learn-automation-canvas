---
id: kit-open-row-context-actions
title: openRowContextActions(page, scope, row) — chuột phải một hàng canvas, "Show Actions", mở menu action
cat: C
summary: Right-click vào toạ độ của hàng, chờ context menu, bấm "Show Actions" ngay trong cùng lần thử (menu bị vẽ lại khi grid làm mới), rồi chờ menu action mở; cả khối thử lại tới 30 s.
related: kit-open-grid-row, kit-row-action-dialog, kit-row-action-ids, canvas-coordinates, canvas-retry-late-paint, pw-mouse, pw-to-pass, pw-get-by-role
---

## Là gì

Các **action** của một hàng (đánh dấu ưu tiên, thêm comment…) mở được bằng **chuột phải** vào hàng: một **context menu** (menu ngữ cảnh) nhỏ hiện ra với link **"Show Actions"**; bấm nó thì một modal liệt kê các action mà vai trò của bạn được phép làm.

**`openRowContextActions(page, scope, row)`** làm cả chuỗi đó cho hàng `row` (đếm từ 0) và chỉ trả về khi **menu action** (`.action-menu`) đã mở. Đây là bước đầu của [openRowActionViaContextMenu](#/syntax/kit-row-action-dialog), [rowActionIds](#/syntax/kit-row-action-ids) và [blockedRowActionLabels](#/syntax/kit-row-action-ids).

## Cú pháp

```ts
import { openRowContextActions } from '@utils/grid';

openRowContextActions(page: Page, scope: Locator, row = 0): Promise<void>

await openRowContextActions(page, widget(page, 'Sales Order Items'), 1);
```

## Bên trong — từng bước

Toàn bộ nằm trong `expect(async () => { … }).toPass({ timeout: 30_000 })` ([toPass](#/syntax/pw-to-pass)):

1. `waitForGridBody(scope, 10_000)`; rỗng → ném `the grid is empty — no row to right-click`.
2. `box = await canvas.boundingBox()`; `null` → ném.
3. `page.mouse.click(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT, { button: 'right' })` ([mouse](#/syntax/pw-mouse)) — cùng công thức toạ độ với [openGridRow](#/syntax/kit-open-grid-row).
4. `showActions = page.getByRole('link', { name: 'Show Actions' })` ([getByRole](#/syntax/pw-get-by-role)); chờ visible 3 s — `right-click never opened the context menu on row <n>`.
5. `showActions.click({ timeout: 3_000 })` — **ngay trong cùng lần thử**.
6. `expect(page.locator('.action-menu'), 'the action menu did not open').toBeVisible({ timeout: 3_000 })`.

Vì sao bước 5 phải nằm trong vòng thử: grid làm mới định kỳ, và mỗi lần làm mới **context menu bị vẽ lại** — link bạn vừa tìm thấy có thể biến mất trước khi click tới. Nếu click nằm ngoài vòng, nó fail mà không được thử lại.

## Ví dụ

```ts
await test.step('Step 2: open the actions of row 1', async () => {
  await openRowContextActions(page, grid, 1);
  const menu = page.locator('.action-menu');
  await expect(menu.locator('.modal-card__title'), 'the menu should belong to row 1').toHaveText('Actions for SO-10002');
  await attachStepShot(page, 2, 'actions of row 1');
  await page.keyboard.press('Escape');
  await expect(menu, 'Escape should close the action menu').toHaveCount(0);
});
```

## Bẫy nó chặn giúp bạn

- **Context menu bị vẽ lại khi grid làm mới**: tìm + click được thử lại cùng nhau.
- **Click phải trước khi canvas vẽ**: không có menu → thử lại.
- **Menu mở cho hàng khác**: helper không chứng minh được hàng nào (canvas không có DOM) — bạn kiểm tra tiêu đề menu "Actions for <key>".

## Lỗi hay gặp

- **Dùng `canvas.click({ button: 'right' })`** không có toạ độ → click vào **giữa** canvas, tức là một hàng ngẫu nhiên. Dùng helper hoặc toạ độ tính từ `boundingBox`.
- **Không kiểm tra tiêu đề menu**: toạ độ lệch một hàng là chạy action trên nhầm đơn hàng. Luôn kiểm tra `Actions for SO-…`.
- **Để menu mở rồi làm việc khác**: modal che các nút. Đóng bằng `Escape` hoặc nút đóng; sau một bước fail, gọi [dismissOpenDialogs](#/syntax/kit-dismiss-open-dialogs).
- **Nhầm menu action với hộp thoại action**: menu (`.action-select`) là danh sách action; hộp thoại (`.action-layout`) là form của **một** action. Xem [actionDialog](#/syntax/kit-row-action-dialog).
