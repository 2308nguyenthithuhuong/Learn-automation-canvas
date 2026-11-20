# B7-01 — `context.storageState({ path })`: lưu session ra file

Đăng nhập qua giao diện mất vài giây. Một bộ test 300 test mà test nào cũng đăng nhập lại là mất cả chục phút, chưa kể bị hệ thống đăng nhập chặn vì "quá nhiều lần thử". Cách làm chuẩn: **đăng nhập một lần, lưu lại session, các test sau dùng lại**.

## Khái niệm

- **Session** (phiên đăng nhập): những gì trình duyệt giữ để app biết "bạn đã đăng nhập": cookie, dữ liệu trong `localStorage`, `sessionStorage`…
- [B] `await context.storageState({ path })` ghi **cookie + localStorage** của mọi origin trong context ra một file JSON. Không có `path` thì nó trả về object.
- [B] `test.info().outputPath('.auth', 'practice.json')` cho một đường dẫn trong thư mục riêng của test (B6-05); thư mục con `.auth` được tạo khi ghi file.
- Hình dạng file:

```json
{
  "cookies": [],
  "origins": [
    { "origin": "http://127.0.0.1:4401", "localStorage": [{ "name": "mini-ops.remember", "value": "{...}" }] }
  ]
}
```

> **Điều chỉnh cho nền tảng:** bộ test thật thường lưu vào `.auth/<tên>.json` ở gốc project (thư mục này nằm trong `.gitignore`). Ở đây mỗi lần chạy có thư mục riêng, nên ta lưu vào `outputPath`.

## App ở module này: Session app

`Session app` cần đăng nhập. Chưa có session thì nó đưa bạn tới trang đăng nhập hai bước (B3), đăng nhập xong thì quay lại, qua một bước **auth-callback** ngắn ("Signing you in…"), rồi hiện **Workspace**. Dòng `#profile-status` đổi thành `Signed in as learner (…)` khi app đã đăng nhập thật sự. App cũng nhớ việc đăng nhập trong localStorage (`mini-ops.remember`).

## Đề bài

1. Đăng nhập (hàm `signIn` có sẵn) và chờ `Signed in as learner`.
2. Lưu session ra file bằng `context.storageState({ path: file })`.
3. Đính kèm file vào báo cáo, tên `storage state`, để bạn mở ra xem nó chứa gì.
4. Phần cuối (có sẵn) đọc lại file và kiểm tra có khoá `mini-ops.remember`.

Starter fail ở `readFileSync` với `ENOENT`: file chưa từng được ghi.

## Kiểm tra ẩn

- learner đăng nhập đúng một lần; app đã tải xong profile.
- Có file đính kèm tên `storage state`.
