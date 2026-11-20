# B3-03 — Debug: nút Login không có `type`

Bài **debug**. Code có sẵn bấm nút Login bằng `page.locator('[type=submit]')` — một thói quen rất phổ biến. Trên trang này nó **không khớp gì cả**.

## Vì sao?

Trong HTML, một `<button>` nằm trong `<form>` mà **không ghi `type`** thì trình duyệt **mặc định** coi nó là nút submit. Nhưng CSS selector `[type=submit]` chỉ khớp phần tử **có thuộc tính `type` được viết ra** trong HTML. Hành vi mặc định không phải thuộc tính, nên selector không thấy nút nào.

Khi locator không khớp gì, `click()` chờ hết 5 giây rồi báo:

```
Error: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('[type=submit]')
```

Dòng `waiting for ...` (đang chờ ...) **không kèm** "locator resolved to …" nghĩa là **chưa từng tìm thấy** phần tử nào — khác với trường hợp tìm thấy nhưng bị che hoặc bị disabled.

## Cách sửa

Tìm nút theo **cái người dùng thấy**: role `button` và chữ "Login".

```ts
await page.getByRole('button', { name: 'Sign in', exact: true }).click();
```

**Bẫy thứ hai:** cạnh nút Login có nút **"Cancel"**. Locator quá rộng như `page.locator('form button')` khớp cả hai (strict mode violation), còn `.first()` có thể bấm nhầm Cancel và quay về bước username.

## Đề bài

1. Chạy code có sẵn, đọc log của lệnh fail.
2. Sửa locator của nút Login bằng `getByRole('button', { name: 'Login', exact: true })`.

## Kiểm tra ẩn

- Luật: dùng `getByRole('button', { name: 'Login' ... })`; không còn `[type=submit]`, không né bằng Enter, không dùng `.first()/.nth()`.
- App ghi nhận `learner` đăng nhập bằng nút Login.
