---
id: canvas-popover-cover
title: Popover che nút — đưa chuột ra chỗ khác trước khi bấm
cat: C
summary: Rê chuột lên tiêu đề cột mở một popover đè lên thanh công cụ; khi chuột còn ở đó popover không đóng và nuốt cú bấm, nên hãy đưa chuột đi (parkPointer) trước khi bấm nút khác.
related: kit-park-pointer, pw-hover, pw-mouse, pw-click, pw-reading-errors, canvas-coordinates
---

## Là gì

Grid của app luyện tập có **popover** (khung chú thích nhỏ hiện khi rê chuột) trên tiêu đề cột, mô tả cột đó ("the stage the order is currently in"). Popover là con của ô tiêu đề và được vẽ **đè lên** thanh công cụ phía trên (nút Export, nút lọc…).

Bẫy: khi con trỏ nằm trên popover, app vẫn coi là đang hover tiêu đề, nên popover **không đóng**. Bây giờ `click()` vào nút Export: Playwright thấy nút bị che và chờ tới hết thời gian, với lỗi kiểu *"<div class="popover"> intercepts pointer events"*. Sau một lệnh [`hover`](#/syntax/pw-hover), hoặc sau khi một cú bấm theo toạ độ để con trỏ dừng ngay trên tiêu đề, bạn rất dễ rơi vào tình huống này.

Cách chữa: **đưa con trỏ ra một chỗ trống** trước khi bấm nút khác. Kit có [`parkPointer(page)`](#/syntax/kit-park-pointer) làm đúng việc đó.

## Cú pháp

```ts
await page.mouse.move(5, 700);   // [B] move the pointer to an empty corner
await parkPointer(page);         // [C] the kit helper, same thing
```

## Ví dụ

```ts
const header = page.locator('table.table-header th').filter({ hasText: 'Active Stage' });
await header.hover();
await expect(page.getByRole('tooltip'), 'the column popover did not open').toContainText('the stage the order is currently in');

await parkPointer(page);                                       // the popover closes
await page.getByRole('button', { name: 'Export' }).click();     // now nothing covers it
```

Đọc lỗi khi quên đưa chuột đi:

```text
locator.click: Timeout 10000ms exceeded.
  - <div role="tooltip" class="popover">…</div> intercepts pointer events
  - retrying click action
```

Dòng *intercepts pointer events* nói rõ **ai** đang che: đó là manh mối để sửa (xem [đọc lỗi](#/syntax/pw-reading-errors)).

## Lỗi hay gặp

- **`click({ force: true })`** để vượt qua: cú bấm được gửi tới **toạ độ** của nút, nhưng popover ở trên nhận nó. Nút vẫn không được bấm, mà Playwright lại không báo lỗi. Đừng dùng `force` để che một bẫy giao diện.
- **Tăng timeout của `click`** → popover không tự đóng, chờ lâu hơn vô ích.
- **Đưa chuột tới một chỗ cũng có popover/tooltip** (một tiêu đề khác) → vẫn bị che. Chọn góc trống, xa grid.
- **Quên rằng `page.mouse.dblclick` trên canvas cũng để con trỏ lại đó** → nếu canvas sát tiêu đề, popover có thể mở. Đưa chuột đi trước khi bấm nút trên thanh công cụ.
