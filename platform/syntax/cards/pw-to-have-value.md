---
id: pw-to-have-value
title: toHaveValue() — giá trị đang nằm trong ô nhập
cat: B
summary: Web-first assertion chờ tới khi ô nhập (input, textarea, select) chứa đúng giá trị mong đợi.
related: pw-fill, pw-press-sequentially, pw-to-have-text, pw-web-first-assertions, pw-get-by-placeholder
---

## Là gì

Chữ bạn **gõ vào** một ô nhập (`<input>`, `<textarea>`) không phải là "text" của phần tử mà là **value** (giá trị) của nó. Vì vậy `toHaveText` không đọc được nó. Dùng **`toHaveValue(x)`**.

Dùng để kiểm tra: ô đã được điền sẵn đúng giá trị, hay sau khi `fill` thì ô thực sự giữ giá trị đó (một số ô tự định dạng lại, cắt bớt, hoặc xoá chữ bạn gõ).

## Cú pháp

```ts
await expect(inputLocator).toHaveValue('PO-7781');
await expect(inputLocator).toHaveValue(/^PO-\d+$/);
await expect(inputLocator).toHaveValue('');          // the field is empty
```

## Ví dụ

```ts
const reference = page.getByRole('textbox', { name: 'Customer reference' });
await expect(reference).toHaveValue('PO-7781');      // prefilled

const search = page.getByPlaceholder('Search orders');
await search.fill('SO-10042');
await expect(search).toHaveValue('SO-10042');        // the field kept what we typed
```

## Lỗi hay gặp

- **Dùng `toHaveText` cho ô nhập**: luôn fail (hoặc so với chuỗi rỗng). Ô nhập → `toHaveValue`.
- **Đọc bằng `textContent()`**: cũng trả về rỗng với input. Nếu thật sự cần giá trị, dùng `await locator.inputValue()`.
- **Locator trỏ vào nhãn (label) hay `<div>` bọc ngoài** thay vì chính ô input → lỗi "Not an input element". Dùng `getByRole('textbox', { name })` hoặc `getByPlaceholder`.
