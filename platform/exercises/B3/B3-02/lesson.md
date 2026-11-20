# B3-02 — `fill()`: điền username và password

## Khái niệm

[B] `locator.fill(value)` điền **cả chuỗi** vào một ô nhập liệu (`<input>`, `<textarea>`, phần tử `contenteditable`) trong **một bước**:

- xoá nội dung cũ,
- đặt giá trị mới,
- phát sự kiện `input` để app biết giá trị đã đổi.

Giống `click()`, `fill()` tự chờ ô nhập **hiển thị**, **bật** và **sửa được** (editable).

```ts
const email = page.locator('#email');
await email.fill('someone@example.com');
await expect(email).toHaveValue('someone@example.com');
```

[B] `expect(input).toHaveValue(v)` kiểm tra giá trị hiện tại của ô. Đây là cách đúng để xác nhận đã điền xong — `toHaveText` **không** đọc giá trị của `<input>`.

> `fill()` **không** gõ từng phím, nên app nào lắng nghe sự kiện **phím** (keydown/keyup) sẽ không thấy gì. Ta sẽ gặp đúng cái bẫy đó ở B3-05.

## Đề bài

Các cú bấm "Next" và "Login" đã có sẵn. Bạn viết phần điền:

1. Điền `learner` vào ô `#usernameInput` và kiểm tra giá trị bằng `toHaveValue`.
2. Sau khi bấm Next, điền `practice@123` vào ô `#passwordInput`.

## Kiểm tra ẩn

- Luật: username và password đều được điền bằng `.fill(`; có `toHaveValue(`.
- App ghi nhận `learner` đăng nhập thành công bằng nút Login.
