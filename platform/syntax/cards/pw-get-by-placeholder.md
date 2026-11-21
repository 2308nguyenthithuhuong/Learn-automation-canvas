---
id: pw-get-by-placeholder
title: getByPlaceholder(text) — tìm ô nhập theo chữ gợi ý mờ
cat: B
summary: Tìm ô input hoặc textarea theo thuộc tính placeholder (chữ gợi ý hiện mờ khi ô còn trống).
related: pw-get-by-role, pw-get-by-text, pw-fill, pw-to-have-value
---

## Là gì

**Placeholder** là chữ gợi ý hiện mờ bên trong một ô nhập khi ô còn trống, ví dụ *"Search orders…"*. Trong HTML đó là thuộc tính `placeholder="Search orders…"`. Khi ô nhập không có nhãn (`<label>`) rõ ràng — rất hay gặp với ô tìm kiếm — **`getByPlaceholder`** là cách tìm dễ đọc nhất.

## Cú pháp

```ts
page.getByPlaceholder('Search orders')                   // chứa, không phân biệt hoa thường
page.getByPlaceholder('Search orders…', { exact: true }) // đúng nguyên văn
page.getByPlaceholder(/search/i)                         // regex
scope.getByPlaceholder('Filter value')                   // trong một vùng
```

## Ví dụ

```ts
const search = page.getByPlaceholder('Search orders');
await search.fill('SO-10003');
await expect(search).toHaveValue('SO-10003');
await expect(page.getByText('SO-10003', { exact: true })).toBeVisible();
```

Placeholder **biến mất** khi ô đã có chữ, nhưng thuộc tính vẫn còn — locator vẫn tìm được ô đó sau khi bạn gõ.

## Thứ tự nên thử

1. [`getByRole('textbox', { name })`](#/syntax/pw-get-by-role) nếu ô có nhãn.
2. `getByLabel('Stage')` nếu có `<label>` gắn với ô.
3. `getByPlaceholder(...)` nếu chỉ có chữ gợi ý.
4. CSS (`#id`) khi không có gì khác.

## Lỗi hay gặp

- **Dùng `getByText` để tìm ô nhập theo chữ gợi ý**: placeholder không phải nội dung chữ của trang → không tìm thấy. Dùng `getByPlaceholder`.
- **Kiểm tra placeholder bằng `toHaveValue`**: giá trị (`value`) của ô trống là `''`, không phải chữ gợi ý. Muốn kiểm tra chữ gợi ý: `await expect(search).toHaveAttribute('placeholder', 'Search orders…')`.
- **Dấu ba chấm**: `…` (một ký tự) khác `...` (ba dấu chấm). Với `exact: true` điều này quan trọng; không exact thì chỉ cần một phần như `'Search orders'`.
