---
id: pw-to-have-text
title: toHaveText() / toContainText() — chữ của phần tử
cat: B
summary: Web-first assertion chờ tới khi chữ của phần tử bằng (toHaveText) hoặc chứa (toContainText) giá trị mong đợi.
related: pw-web-first-assertions, pw-text-content, pw-expect-soft, pw-timeouts, regexp, pw-to-have-value
---

## Là gì

- **`toHaveText(x)`**: chữ của phần tử phải **khớp toàn bộ** `x`.
- **`toContainText(x)`**: chữ của phần tử chỉ cần **chứa** `x`.

Cả hai đều [web-first](#/syntax/pw-web-first-assertions): chúng đọc lại chữ nhiều lần cho tới khi khớp. Nếu một ô lúc đầu ghi "Recalculating…" rồi mới thành "2026-12-06", assertion vẫn pass.

`x` có thể là **chuỗi** (string) hoặc **biểu thức chính quy** (regex — mẫu tìm chữ, viết giữa hai dấu `/`, xem [regexp](#/syntax/regexp)). Với chuỗi, khoảng trắng thừa ở đầu/cuối và nhiều khoảng trắng liên tiếp được bỏ qua.

## Cú pháp

```ts
await expect(locator).toHaveText('Order Confirmed');
await expect(locator).toHaveText(/^SO-\d{5}$/);
await expect(locator).toHaveText('Order Confirmed', { timeout: 15_000 });
await expect(locator).toContainText('LATE01');
await expect(locator).toContainText(/late/i);           // i = ignore upper/lower case

// locator matching several elements: one expected text per element, in order
await expect(locator).toHaveText(['Details', 'Alerts', 'Comments']);
```

## Ví dụ

```ts
const stage = page.locator('#active-stage');

// The backend confirms the order after a few seconds: give it 15 s, done as soon as true
await expect(stage).toHaveText('Order Confirmed', { timeout: 15_000 });

// The alert text is long, only a part matters
await expect(page.locator('.alert-card').first()).toContainText('LATE01');

// A value in a table row
const plant = page.locator('tr', { has: page.locator('th', { hasText: /^Plant$/ }) }).locator('td');
await expect(plant).toHaveText('A310');
```

Thử regex dùng cho `toHaveText(/.../)` ngay ở đây (đây là JavaScript thuần):

```ts try
const pattern = /^SO-\d{5}$/;
console.log(pattern.test('SO-10042'));    // true  → toHaveText would pass
console.log(pattern.test('SO-10042 '));   // false → trailing space breaks ^...$
console.log(/late/i.test('Delivery LATE')); // true  → toContainText(/late/i) passes
```

## So sánh

| | `toHaveText('Open')` | `toContainText('Open')` |
|---|---|---|
| `Open` | pass | pass |
| `Open (2)` | **fail** | pass |
| `Reopened` | fail | **fail** (chữ hoa/thường khác) |

## Lỗi hay gặp

- **Dùng `toContainText` khi cần khớp chính xác**: `toContainText('A31')` pass cả với `A310`. Kiểm tra giá trị thì dùng `toHaveText`.
- **Regex không có `^...$`**: `toHaveText(/A31/)` khớp **một phần** như `toContainText`. Muốn khớp trọn, viết `/^A31$/`.
- **Truyền chuỗi cho nhiều phần tử**: nếu locator khớp 3 ô, `toHaveText('x')` lỗi strict mode. Dùng mảng `['a','b','c']` hoặc thu hẹp locator.
- **Tăng timeout của toàn bộ test thay vì của assertion**: chỉ assertion chậm mới cần `{ timeout }`.
