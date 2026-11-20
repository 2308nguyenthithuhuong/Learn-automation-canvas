# B7-02 — `test.use({ storageState })`: test sau không đăng nhập lại

B7-01 đã lưu session ra file. Giờ ta cho các test khác **bắt đầu từ file đó**: context mới được nạp sẵn cookie + localStorage, app nhận ra bạn và không hỏi đăng nhập nữa.

## Khái niệm

- [B] `test.use({ storageState: FILE })`: mỗi test trong phạm vi đó (file hoặc `describe`) có context được **nạp từ FILE** trước khi mở trang.
- Context đọc file lúc **được tạo**, tức là lúc test bắt đầu. File phải có sẵn trước đó. Vì thế test lưu file chạy trước, trong `test.describe.serial` (B6-09).
- [A] Đường dẫn file: `path.join(os.tmpdir(), 'mini-ops-b7-02-state.json')`, một thư mục tạm cố định mà mọi test trong file đều gọi tên được.

```ts
test.describe('as a signed-in user', () => {
  test.use({ storageState: '.auth/practice.json' });
  test('opens the dashboard', async ({ page }) => { /* already signed in */ });
});
```

> **Điều chỉnh cho nền tảng:** trong bộ test thật, `storageState` thường đặt **một lần trong config** (`use: { storageState: '.auth/practice.json' }` của project chạy test), còn file do project `setup` tạo ra (B6-09). Ở đây config không sửa được, nên ta dùng `test.use` trong spec. Tác dụng giống hệt nhau.

## Đề bài

Session app nhớ đăng nhập trong **localStorage**, nên storageState giữ được nó.

1. Test `sign in and save the session`: lưu session vào `STATE_FILE` bằng `context.storageState({ path })`.
2. Trong `describe('with the saved session')`, thêm `test.use({ storageState: STATE_FILE })`.
3. Hai test trong đó phải vào thẳng Workspace, không thấy form đăng nhập.

Với starter, hai test sau bị đưa về trang đăng nhập: `#profile-status` không bao giờ xuất hiện.

## Kiểm tra ẩn

- Server chỉ thấy **đúng một** lần đăng nhập cho cả 3 test.
- Hai lần vào app nhờ session đã lưu.
