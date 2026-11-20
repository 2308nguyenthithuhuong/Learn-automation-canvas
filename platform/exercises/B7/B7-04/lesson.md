# B7-04 — Lưu sessionStorage và ghi lại bằng `context.addInitScript`

B7-03 cho thấy: storageState không mang theo sessionStorage. Cách sửa mà các bộ test doanh nghiệp thật dùng có hai nửa:

1. **Lưu**: sau khi đăng nhập, đọc toàn bộ sessionStorage trong trang và ghi ra file.
2. **Khôi phục**: trong context mới, đăng ký một **init script** ghi lại các mục đó **trước khi** app chạy. App khởi động, thấy token, và coi như bạn chưa từng rời đi.

## Khái niệm

- [B] `page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)))`: chạy trong trang, biến sessionStorage thành một object `{ key: value }` bình thường rồi gửi về test.
- [B] `context.addInitScript(fn, arg)` (đã gặp ở B6-07): `fn` chạy trong **mỗi** trang của context, **mỗi** lần tải, **trước** script của app. `arg` là dữ liệu JSON chuyển từ test vào trang: `fn` chạy trong trình duyệt nên **không thấy** biến của test.
- Hai chi tiết an toàn trong init script:
  - `if (window.location.origin !== origin) return;`: chỉ ghi cho đúng app (init script cũng chạy ở `about:blank` hay trang khác).
  - Chỉ ghi khi `sessionStorage.getItem(key) === null`: init script chạy lại ở mỗi reload. Nếu ghi đè vô điều kiện, nó sẽ đè lên token **mới hơn** mà app vừa nhận.

```ts
await context.addInitScript(({ origin, entries }) => {
  if (window.location.origin !== origin) return;
  for (const [key, value] of Object.entries(entries)) {
    if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, value);
  }
}, saved);
```

Trong một bộ test thật, hàm này thường có tên kiểu `restoreSessionStorage(context, file)` và nằm trong thư mục `utils/`.

## Đề bài

App vẫn chỉ giữ token trong sessionStorage (như B7-03).

1. TODO 1: đọc sessionStorage bằng `page.evaluate` sau khi đăng nhập (phần lưu file đã có sẵn).
2. TODO 2: viết `restoreSessionStorage` bằng `context.addInitScript` như trên.
3. Hai test sau phải vào thẳng Workspace, kể cả sau `page.reload()`, không đăng nhập lại.

Với starter, `entries` rỗng nên test đầu fail ngay ở `expect(entries['mini-ops.token'])`.

## Kiểm tra ẩn

- Server thấy đúng **một** lần đăng nhập; chỉ lần đầu bị đưa về trang đăng nhập.
- Mọi lần mở app (kể cả reload) đều vào được Workspace.
