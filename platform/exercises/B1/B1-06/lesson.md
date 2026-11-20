# B1-06 — Tổng hợp: spec đầu tiên hoàn chỉnh cho trang chủ

Bài tổng kết module B1. Không có lệnh mới — bạn tự viết một spec hoàn chỉnh từ những gì đã học:

- [B] `test('tên', async ({ page }) => { ... })`
- [B] `page.goto('/')` với đường dẫn tương đối (dựa vào `baseURL`)
- [B] `await expect(page).toHaveTitle(...)`, `await expect(page).toHaveURL(...)`
- [B] `await expect(locator).toBeVisible()`
- [B] `test.use({ trace: 'retain-on-failure' })`

Nhắc lại cách tìm phần tử trong một vùng của trang: gọi locator **từ một locator khác** để chỉ tìm bên trong nó.

```ts
const navigation = page.locator('app-main-navigation');
await expect(navigation.getByRole('link', { name: 'Grid' })).toBeVisible();
```

## Đề bài

Viết `exercise.spec.ts` gồm:

1. Ở đầu file: `test.use({ trace: 'retain-on-failure' })`. Config chung đã có giá trị này, nhưng spec ghi rõ để ai đọc cũng biết: nếu test này fail, sẽ có trace để điều tra — kể cả khi config chung bị đổi.
2. Test `the home screen has its title and URL`:
   - mở app,
   - title là `Mini Ops — Home`,
   - URL kết thúc bằng `/home`.
3. Test `the home screen shows the heading and the navigation`:
   - mở app,
   - heading `Welcome to Mini Ops` hiển thị,
   - trong `app-main-navigation` có link `Home` và link `Dashboard` hiển thị.

App khởi động mất hơn 1 giây (title `Loading…`, URL `/`). Hãy để web-first assertion tự chờ.

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong — một spec chỉ pass "khi may mắn" không được tính.

## Kiểm tra ẩn

- Đúng 2 test với hai tên trên đã chạy và pass.
- Có `test.use({ trace: 'retain-on-failure' })`, `page.goto` với đường dẫn tương đối, `toHaveTitle`, `toHaveURL`, heading chào mừng và `app-main-navigation`.
- Không có `page.title()` / `page.url()`, `waitForTimeout`, địa chỉ máy chủ ghi cứng, `test.skip` / `test.only`.
