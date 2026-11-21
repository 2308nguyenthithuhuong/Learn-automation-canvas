---
id: kit-details-panel
title: detailsPanel(page), detailsPanelSubject(page) — DOM thật duy nhất của một hàng canvas
cat: C
summary: detailsPanel trả locator của panel chi tiết (.details-panel); detailsPanelSubject trả tiêu đề của nó — "Please select a row" khi chưa mở hàng nào, rồi là key của hàng (ví dụ SO-10004).
related: canvas-details-panel-only-dom, canvas-verify-dom, kit-open-grid-row, kit-row-detail-value, kit-open-details-tab, pw-to-have-text, pw-locator
---

## Là gì

Hàng của grid canvas là pixel — bạn không đọc được chữ của nó. Khi bạn double-click một hàng, app mở **details panel** bên cạnh: một khối HTML thật, có **tiêu đề** (key của hàng), các **tab** (Details / Alerts / Comments) và các trường dạng bảng. Đó là **nơi duy nhất** mà giá trị của hàng là DOM để Playwright đọc và assert.

- **`detailsPanel(page)`** — locator `.details-panel` (phần tử đầu tiên). Dùng làm phạm vi cho mọi thứ bên trong panel.
- **`detailsPanelSubject(page)`** — locator `.details-panel .details-panel__header > span`: chữ `Please select a row` khi chưa mở gì, sau đó là key của hàng đang mở.

## Cú pháp

```ts
import { detailsPanel, detailsPanelSubject } from '@utils/grid';

detailsPanel(page: Page): Locator
detailsPanelSubject(page: Page): Locator

await expect(detailsPanelSubject(page)).toHaveText('SO-10004');
await detailsPanel(page).getByRole('button', { name: 'Actions' }).click();
```

## Bên trong — từng bước

1. Cả hai chỉ **tạo locator** — không `await`, không chờ ([locator](#/syntax/pw-locator)). Việc tìm xảy ra khi bạn assert hay click.
2. `detailsPanel` = `page.locator('.details-panel').first()`.
3. `detailsPanelSubject` = `page.locator('.details-panel .details-panel__header > span')` — `>` nghĩa là `span` là **con trực tiếp** của header.

Cách app cư xử (để hiểu vì sao bạn cần chúng):

- Tiêu đề đổi **ngay** khi double-click; phần thân tải sau khoảng 500 ms — có lúc tiêu đề ghi `Loading…`.
- Panel **không bao giờ tự làm mới**: dữ liệu bên dưới đổi thì panel vẫn hiện giá trị cũ cho tới khi bạn mở lại hàng.
- Mở hàng khác giữ nguyên **tab** đang chọn (đang ở Alerts thì vẫn ở Alerts).

## Ví dụ

Kiểm chứng hàng nào đã mở — web-first, nên tự chờ hết `Loading…`:

```ts
await openGridRow(page, grid, 3);
await expect(detailsPanelSubject(page), 'row 3 should be SO-10004').toHaveText('SO-10004');
```

Kiểm chứng "chưa mở gì":

```ts
await expect(detailsPanelSubject(page)).toHaveText('Please select a row');
```

Giới hạn tìm kiếm trong panel:

```ts
const panel = detailsPanel(page);
await expect(panel.locator('tr').first(), 'the details panel painted no fields').toBeAttached();
await panel.getByRole('button', { name: 'Actions' }).click();
```

## Bẫy nó chặn giúp bạn

- **Canvas không cho biết đã click trúng hàng nào**: tiêu đề panel là bằng chứng (xem [kiểm chứng qua DOM](#/syntax/canvas-verify-dom)).
- **Tìm nhầm ngoài panel**: một chữ như "Customer" có thể có ở tiêu đề cột của grid. Bắt đầu từ `detailsPanel(page)`.

## Lỗi hay gặp

- **Đọc `textContent()` của tiêu đề một lần rồi so sánh**: có thể đọc trúng `Loading…`. Dùng `toHaveText` (tự chờ, xem [toHaveText](#/syntax/pw-to-have-text)).
- **Mong panel hiện giá trị mới sau một action**: nó không tự làm mới — mở lại hàng ([panelWhen](#/syntax/kit-panel-when)).
- **`page.locator('.details-panel span')`**: khớp mọi span trong panel → strict mode. Dùng `detailsPanelSubject`.
