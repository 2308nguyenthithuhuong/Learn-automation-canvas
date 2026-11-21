---
id: pw-hover
title: locator.hover() — đưa chuột lên phần tử (không bấm)
cat: B
summary: Di con trỏ chuột tới giữa phần tử để hiện tooltip, popover hoặc menu khi rê chuột; nhớ đưa chuột đi chỗ khác khi popup che phần khác.
related: pw-mouse, pw-click, pw-to-be-visible, pw-to-have-text, pw-to-have-count
---

## Là gì

Một số thông tin chỉ hiện khi **rê chuột lên**: tooltip giải thích một nút biểu tượng, popover mô tả một cột, menu con. **`hover()`** di con trỏ tới giữa phần tử mà **không bấm**. Như mọi hành động khác, nó tự chờ phần tử hiển thị và đứng yên.

## Cú pháp

```ts
await locator.hover();
await locator.hover({ position: { x: 5, y: 5 } });   // điểm cụ thể trong phần tử
await locator.hover({ timeout: 10_000 });
```

## Ví dụ

Đọc tooltip của nút "Advanced filter" của đúng widget:

```ts
await archive.getByRole('button', { name: 'Advanced filter' }).hover();
await expect(page.getByRole('tooltip')).toHaveText('Advanced filter for Sales Orders Archive');
```

Popover của tiêu đề cột, rồi **đưa chuột đi** để nó đóng:

```ts
await page.locator('table.table-header th', { hasText: 'Active Stage' }).hover();
await expect(page.getByRole('tooltip')).toContainText('the stage the order is currently in');

await page.mouse.move(0, 0);                                // rời phần tử
await expect(page.getByRole('tooltip')).toHaveCount(0);     // popover đã đóng
```

Vì sao phải đưa chuột đi? Con trỏ **ở lại** chỗ cũ sau `hover()`. Popover còn mở có thể **che** nút bạn định bấm tiếp theo → `click()` báo *... intercepts pointer events*.

## Lỗi hay gặp

- **Đọc tooltip ngay mà không chờ**: tooltip thường có độ trễ. Dùng `await expect(tooltip).toBeVisible()` / `toHaveText`, không dùng `isVisible()`.
- **Hover vào phần tử trong canvas**: không có phần tử để locator tìm. Dùng [`page.mouse.move(x, y)`](#/syntax/pw-mouse).
- **Popup che bước sau**: sau khi đọc xong, `page.mouse.move(...)` ra vùng trống, hoặc hover sang phần tử khác.
- **Tooltip có nhiều cái cùng lúc** (cái cũ chưa đóng) → `getByRole('tooltip')` khớp 2, strict mode violation. Chờ cái cũ đóng (`toHaveCount(0)`) trước khi hover cái mới.
