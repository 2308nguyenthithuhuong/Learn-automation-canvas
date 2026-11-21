---
id: pw-fill
title: locator.fill(value) — điền chữ vào ô nhập
cat: B
summary: Xoá nội dung cũ rồi đặt giá trị mới vào input, textarea hoặc phần tử contenteditable trong một lần, kích hoạt sự kiện input.
related: pw-press-sequentially, pw-to-have-value, pw-keyboard, pw-get-by-placeholder, pw-auto-waiting
---

## Là gì

**`fill(value)`** điền một chuỗi vào ô nhập: nó **xoá** nội dung đang có, đặt giá trị mới **một lần**, rồi phát sự kiện `input` để app biết ô đã thay đổi. Nhanh và chắc chắn, nên đây là cách mặc định để nhập liệu: tên đăng nhập, mật khẩu, số đơn hàng trong ô lọc.

Trước khi điền, Playwright tự chờ ô hiển thị, được bật và sửa được (xem [auto-waiting](#/syntax/pw-auto-waiting)).

## Cú pháp

```ts
await locator.fill('text');   // thay toàn bộ nội dung
await locator.fill('');       // xoá trống ô
await locator.clear();        // tương đương fill('')
```

Giá trị phải là **chuỗi**. Số thì đổi trước: `fill(String(12))`.

## Ví dụ

```ts
await page.locator('#usernameInput').fill('learner');
await page.getByRole('button', { name: 'Next' }).click();
await page.locator('#passwordInput').fill('practice@123');
await page.getByRole('button', { name: 'Login', exact: true }).click();
```

Điền rồi kiểm tra giá trị:

```ts
const value = rule.locator('.rule-entry__comparison input');
await value.fill('SO-10003');
await expect(value).toHaveValue('SO-10003');
```

## fill hay pressSequentially?

`fill` **không gõ từng phím**: nó không phát `keydown`/`keyup`. Hầu hết ô nhập không quan tâm. Nhưng các ô **gợi ý khi gõ** (typeahead, autocomplete) thường chỉ mở danh sách khi nghe sự kiện phím → với `fill` danh sách không mở. Khi đó dùng [pressSequentially](#/syntax/pw-press-sequentially).

| | `fill` | `pressSequentially` |
|---|---|---|
| Xoá nội dung cũ | có | **không** (gõ nối thêm) |
| Sự kiện phím | không | có, từng ký tự |
| Tốc độ | tức thì | từng phím (có thể thêm `delay`) |
| Dùng cho | hầu hết ô nhập | typeahead, ô có logic theo phím |

## Lỗi hay gặp

- **Truyền số**: `fill(12)` → lỗi kiểu. Viết `fill('12')`.
- **Điền vào thẻ bọc ngoài**: `page.locator('.property-selector').fill(...)` lỗi "Element is not an input". Trỏ tới chính `input` bên trong: `.property-selector input`.
- **Typeahead không mở danh sách** sau `fill` → dùng `pressSequentially`.
- **Kiểm tra bằng `toHaveText`**: chữ trong ô nhập là **value**, không phải text. Dùng [toHaveValue](#/syntax/pw-to-have-value).
- **Ghi mật khẩu thật trong spec**: dùng biến môi trường hoặc tài khoản luyện tập, đừng commit mật khẩu thật.
