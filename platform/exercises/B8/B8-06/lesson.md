# B8-06 — `page.request.get` với bearer token

Đôi khi test cần hỏi **thẳng backend** thay vì đi qua giao diện: kiểm tra số liệu, chuẩn bị dữ liệu, đối chiếu UI với API. [B] `page.request` là một HTTP client đi kèm page:

```ts
const response = await page.request.get('/api/profile', {
  headers: { Authorization: `Bearer ${token}` },
});
expect(response.status()).toBe(200);
const body = await response.json();
```

- URL tương đối dùng `baseURL` của project, giống `page.goto('/')`.
- `page.request` dùng chung **cookie** với trình duyệt, nhưng **không** đọc sessionStorage và không chạy JavaScript của trang. App lưu token ở sessionStorage và tự thêm header `Authorization` cho mọi lời gọi; `page.request` không biết việc đó → không có header → **401 Unauthorized**.
- Vậy phải tự lấy token (`page.evaluate(() => sessionStorage.getItem('mini-ops.token'))`, B8-02) và gửi header `Authorization: Bearer <token>`.
- `request.get` **không ném lỗi** khi status là 4xx/5xx; bạn phải tự kiểm tra `status()`.

## Endpoint

`GET /api/feed/summary` (cần bearer) trả về:

```json
{ "feed": "orders", "total": 12, "byStage": { "In Transit": 2, "Delivered": 2, ... }, "user": "learner" }
```

## Đề bài

1. Chờ trang báo `Signed in as learner` và bảng Feed info báo `Complete` (đã viết sẵn).
2. Đọc token từ sessionStorage bằng `page.evaluate`.
3. Gọi `page.request.get('/api/feed/summary', ...)` kèm header `Authorization: Bearer <token>`.
4. Phần kiểm tra đã viết sẵn: status 200, `total` bằng số trong dòng `HTTP snapshot: N orders`, `byStage['In Transit']` bằng số hàng bảng Orders.

Chạy code có sẵn trước để thấy 401 khi thiếu header.

## Kiểm tra ẩn

- Luật: có `request.get(`, `Authorization`, `Bearer `, đọc `sessionStorage`; không gọi `fetch(`; không tự xin token mới.
- Server ghi nhận lời gọi `/api/feed/summary` cuối cùng có bearer token hợp lệ.
- Số đơn hàng của app trong bài này khác các bài khác: đừng viết cứng.
