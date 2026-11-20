# B5-08 — `page.waitForURL`: chờ rời trang `/auth-callback`

Nhiều app đăng nhập qua một trang trung gian: bấm **Sign in**, trình duyệt sang `/auth-callback?code=…`, app đổi mã lấy token, rồi mới đưa bạn về trang chính. Trong lúc ở callback, trang chính **chưa có**. Bước kế tiếp của test phải chờ cho tới khi **rời** callback.

## `page.waitForURL`

[B] `page.waitForURL(x)` chờ tới khi URL của trang khớp `x`. `x` có thể là:

```ts
await page.waitForURL('**/slow');                                    // glob
await page.waitForURL(/\/slow$/);                                   // regex
await page.waitForURL((url) => !url.pathname.includes('auth-callback'));   // hàm nhận URL
```

- Nó chờ tối đa **`navigationTimeout`** (15 s trong project này), không phải `expect.timeout` (5 s).
- URL **đã** khớp ngay lúc gọi thì nó trả về luôn.
- Hàm nhận URL hợp với câu "chờ **rời** trang X", khi bạn không chắc trang đích chính xác là gì.

## Đề bài

Trên Order tracker, nút **Sign in again** dẫn sang `/auth-callback?code=practice`. Trang đó hiện `Signing you in…` khoảng **6,5 giây** rồi quay về `/slow`.

1. Chạy starter. `toHaveURL(/\/slow$/)` fail sau 5 s. Đọc `Received`: URL vẫn đang là `…/auth-callback?code=practice`.
2. Thay bằng `page.waitForURL(...)`: chờ URL **không còn** chứa `auth-callback` (dùng hàm nhận `url`).
3. Khẳng định `#signed-in` là `Signed in as learner`.
4. Trả lời quiz.

## Kiểm tra ẩn

- Luật: có `waitForURL(`; không dùng `waitForTimeout`.
- Luồng đăng nhập đi hết trang callback đúng một lần.
