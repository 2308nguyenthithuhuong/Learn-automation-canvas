---
id: pw-press-sequentially
title: pressSequentially(text) — gõ từng phím như người thật
cat: B
summary: Gõ từng ký tự vào phần tử, phát keydown/keypress/input/keyup cho mỗi phím; dùng cho ô gợi ý (typeahead) mà fill() không kích hoạt được.
related: pw-fill, pw-keyboard, pw-to-have-value, pw-filter
---

## Là gì

Một số ô nhập có logic **chạy theo từng phím**: ô gợi ý (typeahead) mở danh sách khi bạn gõ ký tự, ô tìm kiếm lọc ngay khi gõ, ô tự định dạng ngày. Chúng nghe các sự kiện bàn phím (`keydown`, `keyup`).

[`fill`](#/syntax/pw-fill) đặt giá trị một lần, **không phát sự kiện phím** → những ô này không phản ứng. **`pressSequentially(text)`** gõ **từng ký tự**, mỗi ký tự là một lần nhấn phím thật, nên app thấy đúng như người dùng gõ.

## Cú pháp

```ts
await locator.pressSequentially('Sales');                  // gõ S, a, l, e, s
await locator.pressSequentially('Sales', { delay: 100 });  // nghỉ 100 ms giữa hai phím
```

Lưu ý: `pressSequentially` **gõ nối thêm** vào nội dung đang có, không xoá trước. Cần ô trống thì `await locator.clear()` trước.

## Ví dụ

Chọn thuộc tính trong một typeahead của trình lọc nâng cao:

```ts
const rule = dialog.locator('.rule-entry');
const property = rule.locator('.property-selector__typeahead input');
await property.pressSequentially('Sales');   // fill() sẽ không mở danh sách gợi ý
await dialog.locator('.typeahead-single__options--item__label', { hasText: 'Sales Order Number' }).click();
```

Phân biệt "fill vs pressSequentially" bằng mô phỏng sự kiện (chạy được):

```ts try
const events: string[] = [];
function fill(text: string) { events.push(`input(value="${text}")`); }
function pressSequentially(text: string) {
  for (const ch of text) events.push(`keydown ${ch}`, 'input', `keyup ${ch}`);
}

fill('SO');
console.log('fill:', events.splice(0));
pressSequentially('SO');
console.log('pressSequentially:', events.splice(0));
// typeahead chỉ mở khi thấy keydown/keyup → chỉ cách thứ hai kích hoạt nó
```

## Khi nào dùng / khi nào không

- **Dùng**: typeahead/autocomplete, ô lọc khi gõ, ô có mặt nạ định dạng (ngày, số điện thoại), khi `fill` đã thử mà app không phản ứng.
- **Không dùng** cho ô nhập bình thường: chậm hơn và không xoá nội dung cũ. Mặc định là `fill`.
- Phím đặc biệt (Enter, Escape, mũi tên) → dùng [`press`](#/syntax/pw-keyboard), không phải `pressSequentially('Enter')` (sẽ gõ chữ E-n-t-e-r).

## Lỗi hay gặp

- **Gõ nối vào giá trị cũ**: ô đang có "Sa", gõ thêm "Sales" thành "SaSales". `clear()` trước.
- **Chọn gợi ý trước khi danh sách hiện**: sau khi gõ, bấm vào mục gợi ý bằng locator — `click()` tự chờ mục đó xuất hiện. Đừng chèn `waitForTimeout`.
- **Gõ cả chuỗi dài khi chỉ cần vài ký tự**: typeahead thường lọc theo vài ký tự đầu; gõ ít hơn thì nhanh hơn và ít phụ thuộc vào tên đầy đủ.
- **Dùng `page.type` / `locator.type`**: API cũ, đã không còn khuyến nghị. Dùng `pressSequentially`.
