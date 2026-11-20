# C1-03 — Tự viết `openAuthenticatedApp`: hiện ra chưa chắc đã đăng nhập

Hầu như spec nào cũng bắt đầu bằng "mở app, đã đăng nhập". Viết sai bước này thì **mọi** spec đều flaky (lúc pass lúc fail không rõ lý do). Ở bài này bạn tự viết phiên bản nhỏ, rồi so sánh với bản có sẵn trong `@utils/app`.

## Mini Ops boot như thế nào

1. `goto('/')`. Trình duyệt chưa có session nên app chuyển sang **form đăng nhập hai bước**: `#usernameInput` → `#submitUsernameButton`, rồi `#passwordInput` → nút **Login**. Tài khoản: `learner` / `practice@123`.
2. App nhận một **bearer token** thật (chuỗi chứng thực gửi kèm header `Authorization: Bearer …` của mọi API call) và lưu vào sessionStorage.
3. App đi qua bước `/ops/auth-callback`, gọi `/api/profile` **bằng token**, rồi mới đặt `window.APP_CONFIG` và vẽ `app-main-navigation` + `<main>`.

Ở bài này app boot **chậm** (1,5 giây). Thấy trang "hiện ra" chưa có nghĩa là đã đăng nhập: bằng chứng đúng là **một API call có bearer token đã trả lời OK**.

## Công cụ

- [B] `locator.or(other)`: chờ **cái nào đến trước** (form đăng nhập hoặc shell). Nếu session còn sống thì không có form.
- [B] `page.waitForResponse(predicate)` trả về một Promise. **Tạo promise TRƯỚC khi `goto`**, nếu không response có thể đến trước khi bạn bắt đầu chờ. Hàm `predicate` được phép là `async`.
- [B] `response.request().headerValue('authorization')`: header Authorization của request (hoặc `null`).

```ts
const authenticated = page.waitForResponse(
  async (r) => r.url().includes('/api/') && r.ok() && !!(await r.request().headerValue('authorization')),
  { timeout: 30_000 },
);
await page.goto(path);
// … đăng nhập nếu cần, chờ shell …
await authenticated;
```

Bản thật trong framework còn **reload một lần** nếu app không boot được. Bạn có thể bọc phần trên trong `try { … } catch { … thử lại một lần }`.

## Đề bài

Viết `openAuthenticatedApp(page, path = '/')`:

1. Đặt chờ response có bearer, rồi `goto(path)`.
2. Chờ form đăng nhập **hoặc** `app-main-navigation`. Nếu là form thì đăng nhập.
3. Chờ `app-main-navigation` hiện, chờ response có bearer, và chờ URL **không còn** `auth-callback`.

Hai test có sẵn dùng hàm của bạn. Test 1 gọi API ngay sau khi mở app bằng [C] `apiGet` (cần `window.APP_CONFIG` và token). Test 2 mở thẳng một trang sâu (deep link), là `/ops/admin/users`.

## Kiểm tra ẩn

- Có kiểm tra header Authorization; không import bản có sẵn; không `waitForTimeout`.
- Cả hai test đều tự đăng nhập.
