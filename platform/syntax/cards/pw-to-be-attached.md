---
id: pw-to-be-attached
title: toBeAttached() — phần tử có trong DOM (hiện hay ẩn đều được)
cat: B
summary: Web-first assertion chờ tới khi phần tử có mặt trong DOM, bất kể nó có đang hiện hay không.
related: pw-to-be-visible, pw-wait-for, pw-to-have-count, pw-get-by-role, pw-css-selectors
---

## Là gì

**DOM** là "cây" các phần tử HTML mà trình duyệt đang giữ cho trang. Một phần tử có thể **nằm trong DOM** nhưng **không hiện** (ví dụ một hàng trong mục bị thu gọn). **`toBeAttached()`** chỉ hỏi "nó có trong DOM không?", không quan tâm hiện hay ẩn.

Hữu ích khi bạn cần chứng minh "dữ liệu đã có, chỉ là đang bị ẩn", hoặc khi phân biệt hai lỗi: "không có dữ liệu" và "có nhưng không hiện".

**Lưu ý quan trọng**: các locator `getByRole`, `getByLabel`… dựa trên **accessibility tree** (cây trợ năng, thứ trình đọc màn hình dùng) — chúng **bỏ qua phần tử ẩn**. Muốn tìm phần tử ẩn, dùng CSS (`page.locator(...)`).

## Cú pháp

```ts
await expect(locator).toBeAttached();
await expect(locator).toBeAttached({ attached: false });   // must NOT be in the DOM
```

## Ví dụ

```ts
// CSS sees hidden rows too
const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
await expect(row).toBeAttached();    // in the DOM
await expect(row).toBeHidden();      // but not shown
await expect(row.locator('td')).toHaveText('FCA');   // text of hidden elements is still readable

// getByRole ignores hidden elements: it only finds the row once the section is open
await page.getByRole('button', { name: /Logistics/ }).click();
await expect(page.getByRole('row', { name: /Incoterms/ })).toBeVisible();
```

## Bảng: ba câu hỏi khác nhau

| Assertion | Câu hỏi |
|---|---|
| `toBeAttached()` | Có trong DOM không? |
| `toBeVisible()` | Có trong DOM **và** đang hiện? |
| `toBeHidden()` | Không hiện, hoặc không có trong DOM? |

## Lỗi hay gặp

- **Dùng `getByRole` cho phần tử ẩn rồi thấy `toBeAttached` fail**: getByRole không thấy phần tử ẩn. Dùng CSS locator.
- **Dùng `toBeAttached` để chứng minh người dùng thấy**: không đủ, phần tử có thể đang ẩn. Dùng `toBeVisible`.
