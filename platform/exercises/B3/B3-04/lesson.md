# B3-04 — `press('Enter')`: submit khi form không có nút

Ở cấu hình này, bước password **không có nút nào** — người dùng gõ mật khẩu rồi nhấn **Enter**. Test phải làm giống hệt.

## Khái niệm

Hai cách nhấn phím:

- [B] `locator.press(key)`: **focus** vào phần tử (đưa con trỏ nhập vào nó) rồi nhấn phím. Rõ ràng phím đi vào đâu — nên ưu tiên.
- [B] `page.keyboard.press(key)`: nhấn phím vào **phần tử đang có focus**, dù đó là phần tử nào. Tiện khi phím có tác dụng cho cả trang (ví dụ Escape đóng modal — B3-09).

```ts
const search = page.getByPlaceholder('Search');
await search.fill('invoice');
await search.press('Enter');          // Enter goes to the search box

await page.keyboard.press('Escape');  // goes to whatever has focus right now
```

Tên phím: `'Enter'`, `'Escape'`, `'Tab'`, `'ArrowDown'`, `'Backspace'`… Tổ hợp phím viết bằng `+`: `'Control+A'`, `'Shift+Tab'`.

## Đề bài

Code có sẵn đang cố bấm nút "Login" — nút không tồn tại ở cấu hình này nên test fail.

1. Ở bước username, nút "Next" vẫn có — giữ nguyên.
2. Sau khi điền password, **thay** cú bấm nút Login bằng **Enter** trong ô `#passwordInput`.

## Kiểm tra ẩn

- Luật: có `press('Enter')`.
- App ghi nhận `learner` đăng nhập **bằng phím Enter**.
