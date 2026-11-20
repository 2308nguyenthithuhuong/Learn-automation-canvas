# B7-06 — Đã render ≠ đã đăng nhập: chờ response có `Authorization`

Một cái bẫy rất hay gặp trong các bộ test doanh nghiệp thật: trang **đã hiện**, nút **đã bấm được**, nhưng app **chưa đăng nhập xong**. Thao tác lúc đó bị bỏ qua lặng lẽ, hoặc request đi mà không có token. Auto-wait của Playwright chỉ kiểm tra **phần tử** (hiện, enabled, đứng yên). Nó không biết app đã sẵn sàng về mặt logic chưa.

## Khái niệm

- App gọi API kèm header `Authorization: Bearer <token>`. Response **đầu tiên** của một request có header đó là tín hiệu chắc chắn: "app đã có token và server đã chấp nhận nó".
- [B] `page.waitForResponse(predicate, { timeout })` trả về một Promise, resolve với response đầu tiên mà `predicate(response)` trả về `true`.
  - `response.request().headers()` là header của **request** đã gửi đi (tên header viết thường: `'authorization'`).
  - `response.status()`, `response.url()`.
- **Thứ tự quan trọng**: tạo Promise **trước** thao tác gây ra request, `await` nó **sau**. Gọi muộn thì có thể bỏ lỡ response đã đến.
- [B] `page.on('response', handler)` (B6-06) là cách nghe **mọi** response. `waitForResponse` là cách chờ **một** response.

```ts
const saved = page.waitForResponse((r) => r.url().endsWith('/api/orders') && r.request().method() === 'POST');
await page.getByRole('button', { name: 'Save' }).click();
expect((await saved).status()).toBe(201);
```

## Đề bài

Ở bài này, Workspace và nút **Load orders** hiện ra ngay, nhưng app chỉ gọi `GET /api/profile` (kèm bearer token) **2 giây sau**. Bấm Load orders trước lúc đó thì app bỏ qua cú bấm. Starter fail ở `toHaveCount(12)`: bảng không bao giờ xuất hiện.

1. Trước `page.goto`, tạo `page.waitForResponse(...)` chờ response `/api/...` đầu tiên có request mang header `authorization` và status 200.
2. Sau khi thấy heading, `await` nó và in `first authenticated call: <pathname>`.
3. Rồi mới bấm Load orders.

Không chờ bằng chữ `#profile-status`: bài này luyện chờ theo mạng.

## Kiểm tra ẩn

- Không có cú bấm Load orders nào rơi vào lúc app chưa đăng nhập xong; danh sách đơn đã được tải.
- Output có `first authenticated call: /api/profile`.
