---
id: pw-select-option
title: selectOption(value) — chọn một mục trong danh sách thả xuống <select>
cat: B
summary: Chọn mục của một thẻ <select> theo giá trị, theo nhãn hoặc theo vị trí; chỉ dùng cho <select> thật, không cho dropdown tự vẽ.
related: pw-click, pw-to-have-value, pw-get-by-role, pw-websocket
---

## Là gì

Thẻ **`<select>`** là danh sách thả xuống "gốc" của trình duyệt, mỗi mục là một `<option value="...">Nhãn</option>`. Bạn không bấm từng mục được như nút thường (danh sách mở ra do hệ điều hành vẽ). **`selectOption(...)`** chọn mục trực tiếp và phát sự kiện `change` để app biết.

## Cú pháp

```ts
await select.selectOption('Delivered');                  // theo value HOẶC nhãn
await select.selectOption({ label: 'Delivered' });       // chỉ theo nhãn hiển thị
await select.selectOption({ value: 'delivered' });       // chỉ theo thuộc tính value
await select.selectOption({ index: 2 });                 // theo vị trí (từ 0)
await select.selectOption(['A301', 'A310']);             // nhiều mục (<select multiple>)
```

Kết quả trả về là mảng các `value` đã được chọn.

## Ví dụ

Đổi bộ lọc "Stage" và kiểm tra app gửi điều kiện lọc mới:

```ts
await page.getByLabel('Stage').selectOption('Delivered');
await expect(page.getByLabel('Stage')).toHaveValue('Delivered');
await expect.poll(() => filters.at(-1), { timeout: 15_000 }).toBe("stage eq 'Delivered'");
```

Với `<select>`, `toHaveValue` so với **value** của mục đang chọn (không phải nhãn).

## Dropdown tự vẽ thì sao?

Rất nhiều giao diện không dùng `<select>` mà tự vẽ dropdown bằng `<div>`/`<button>` (ví dụ `button.dropdown-toggle` + danh sách `.dropdown-item`). `selectOption` **không dùng được** cho chúng — báo *Element is not a &lt;select&gt; element*. Khi đó làm như người dùng: bấm mở, rồi bấm mục:

```ts
await rule.locator('button.dropdown-toggle').click();
await rule.locator('.dropdown-item').filter({ hasText: /^Is$/ }).click();
```

Mở DevTools để xem: thấy thẻ `<select>` → `selectOption`; thấy `<div>`/`<ul>` → `click`.

## Lỗi hay gặp

- **Dùng `selectOption` cho dropdown tự vẽ** → lỗi "not a select element". Dùng hai lần `click()`.
- **Nhầm value với nhãn**: `<option value="DLV">Delivered</option>` — `selectOption('Delivered')` vẫn tìm được theo nhãn, nhưng `toHaveValue` sau đó phải so với `'DLV'`.
- **Bấm `click()` vào `<option>`**: không hoạt động ổn định. Dùng `selectOption`.
- **Mục chưa có lúc gọi** (danh sách tải từ API): `selectOption` tự chờ mục xuất hiện tới `actionTimeout`; nếu không bao giờ có, log cho biết `did not find some options`.
