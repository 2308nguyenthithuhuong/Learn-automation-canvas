---
id: pw-response
title: Response / Request — đọc status, URL, JSON và header của một lần gọi mạng
cat: B
summary: Object response (từ page.on, waitForResponse hay page.request) có status(), url(), ok(), json(), request(); request có headers() và headerValue(name).
related: pw-wait-for-response, pw-page-on, pw-request, optional-chaining, async-await
---

## Là gì

Mỗi lần trang (hoặc test) gọi server, Playwright cho bạn một object **Response**. Từ đó bạn đọc được:

| Gọi | Trả về | Ghi chú |
|---|---|---|
| `response.status()` | số, ví dụ `200`, `401`, `500` | 2xx = thành công, 4xx = lỗi phía gọi, 5xx = lỗi server |
| `response.ok()` | `true` khi status 200–299 | |
| `response.url()` | chuỗi URL đầy đủ | có cả host và query |
| `await response.json()` | dữ liệu body đã parse | **cần await** |
| `await response.text()` | body dạng chuỗi | **cần await** |
| `response.request()` | object **Request** đã gửi đi | |
| `request.headers()` | object header, **tên viết thường** | đồng bộ, không cần await |
| `await request.headerValue('authorization')` | giá trị một header hoặc `null` | không phân biệt hoa thường |

**Header** là các dòng thông tin đi kèm request, ví dụ `Authorization: Bearer tok_…` chứng minh người gọi đã đăng nhập.

## Cú pháp

```ts
response.status()                        // number
response.url()                           // string
await response.json()                    // parsed body
response.request().headers()['authorization']
await response.request().headerValue('authorization')
```

## Ví dụ

### 1. Ghi lại response lỗi

```ts
page.on('response', (response) => {
  if (response.status() >= 400) console.log(`[http ${response.status()}] ${response.url()}`);
});
```

### 2. Response đã có token chưa?

```ts
const response = await page.waitForResponse(
  (r) => r.url().includes('/api/') && !!r.request().headers()['authorization'] && r.status() === 200,
);
```

### 3. Đọc body của API

```ts
const response = await page.request.get('/api/feed/summary', { headers: { Authorization: `Bearer ${token}` } });
expect(response.status()).toBe(200);
const summary = await response.json();
expect(summary.total).toBe(12);
```

### 4. Làm việc với URL và header — thử ngay

```ts try
const url = 'http://localhost:4401/api/orders?stage=In%20Transit';
const u = new URL(url);
console.log(u.pathname);                    // /api/orders
console.log(u.searchParams.get('stage'));   // In Transit

// headers() gives lower-case names
const headers: Record<string, string> = { authorization: 'Bearer tok_ab12', 'content-type': 'application/json' };
console.log(headers['authorization']);      // Bearer tok_ab12
console.log(headers['Authorization']);      // undefined ← the trap
console.log(/^5\d\d$/.test(String(500)));   // true: a 5xx status
```

## Lỗi hay gặp

- **`response.status` không có ngoặc** → bạn nhận một hàm, không phải số; `expect(response.status).toBe(200)` luôn fail. Viết `response.status()`.
- **Quên `await` trước `json()`** → `summary.total` là `undefined` vì `summary` là Promise.
- **`headers()['Authorization']`** (chữ A hoa) → `undefined`. `headers()` trả tên viết thường. Hoặc dùng `await headerValue('Authorization')`.
- **So `url()` bằng `===` với đường dẫn ngắn**: `'/api/orders' === response.url()` là sai vì url có host. Dùng `includes` hoặc `new URL(...).pathname`.
- **Đọc body của response chuyển hướng (redirect 3xx)**: không có body. Lọc theo status trước.
