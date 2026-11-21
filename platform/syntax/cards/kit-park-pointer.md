---
id: kit-park-pointer
title: parkPointer(page) — dời chuột ra chỗ trống để popover đóng lại
cat: C
summary: Di chuột tới (5, 700), xa tiêu đề cột của grid, để popover mở khi hover tự đóng và không che các nút khác.
related: canvas-popover-cover, pw-mouse, pw-hover, pw-to-have-count
---

## Là gì

Rê chuột lên **tiêu đề cột** của grid làm hiện một **popover** (khung chú thích nổi) giải thích cột đó. Popover thuộc về ô tiêu đề và **ở lại chừng nào chuột còn đó** — trong lúc ấy nó có thể **che** các nút gần đó (Export, bộ lọc…). Click vào nút bị che sẽ trúng popover, hoặc Playwright chờ mãi vì "element intercepts pointer events".

Playwright không tự dời chuột sau một lần `hover()`. **`parkPointer(page)`** "đỗ" chuột ở một góc trống (`x = 5, y = 700`) để popover đóng.

## Cú pháp

```ts
import { parkPointer } from '@utils/grid';

parkPointer(page: Page): Promise<void>

await parkPointer(page);
```

## Bên trong — từng bước

1. `await page.mouse.move(5, 700)` ([mouse](#/syntax/pw-mouse)) — đúng một dòng. Điểm đó nằm ở mép trái, dưới vùng tiêu đề, không có control nào.
2. Không chờ gì: bạn tự kiểm tra popover đã đóng (`toHaveCount(0)`).

## Ví dụ

```ts
await page.locator('table.table-header th', { hasText: 'Active Stage' }).hover();
await expect(page.getByRole('tooltip')).toContainText('the stage the order is currently in');

// The popover belongs to the header cell and covers the toolbar until the pointer leaves it.
await parkPointer(page);
await expect(page.getByRole('tooltip'), 'the header popover should close once the pointer leaves').toHaveCount(0);
await page.getByRole('button', { name: 'Export' }).click();
```

## Bẫy nó chặn giúp bạn

- **Popover che control** sau một lần hover (có chủ ý, hoặc vô tình khi `click()` đi ngang qua tiêu đề): dời chuột trước khi bấm nút kế tiếp.
- **Ảnh bằng chứng bị popover che mất dữ liệu**: đỗ chuột trước khi chụp.

## Lỗi hay gặp

- **Không kiểm tra popover đã đóng**: popover có thể đóng có độ trễ. `await expect(tooltip).toHaveCount(0)` sau khi đỗ.
- **Đỗ chuột lên chính canvas**: canvas cũng có hiệu ứng hover (tô sáng hàng). Điểm đỗ phải ở vùng trống.
- **Dùng `page.mouse.move(0, 0)`**: góc trên-trái thường là thanh điều hướng, có menu hover riêng. Dùng helper.
- **Gọi giữa một thao tác cần chuột** (ví dụ giữa `mouse.down()` và `mouse.up()`): sẽ biến thao tác thành kéo-thả.
