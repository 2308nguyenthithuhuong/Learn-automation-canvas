---
id: pw-request
title: page.request / request.get / fetch — gọi API thẳng từ test
cat: B
summary: Gửi HTTP request từ test (không qua màn hình) để chuẩn bị dữ liệu, kiểm tra server hoặc so sánh với UI; page.request dùng chung cookie với trang.
related: pw-response, pw-browser-storage, pw-storage-state, pw-rejects-to-throw, async-await, template-literal
---

## Là gì

Không phải bước nào cũng nên làm bằng click. Hỏi server "có bao nhiêu đơn In Transit?" bằng một lời gọi API thì nhanh và chắc hơn; sau đó so với con số trên màn hình. Playwright có **APIRequestContext** — một "trình gửi request" không cần trình duyệt:

- **`page.request`** — gắn với trang: dùng chung **cookie** và `baseURL`. Nhưng **không** tự gửi token nằm trong sessionStorage — bạn phải tự thêm header.
- **fixture `request`** — `async ({ request }) => …`: một trình gửi riêng, cũng dùng `baseURL` của config.
- **`fetch(url)`** — hàm có sẵn của Node (từ Node 18). Không biết `baseURL`, nên cần URL đầy đủ.

## Cú pháp

```ts
const response = await page.request.get('/api/path', { headers: { Authorization: `Bearer ${token}` } });
const response = await request.get('/api/path', { headers, params: { stage: 'In Transit' } });
await request.post('/api/path', { data: { key: 'value' } });   // data → JSON body

const res = await fetch(`${APP_URL}/api/path`);   // plain Node
res.ok; res.status;                               // properties, NOT functions, in fetch
await res.json();
```

## Ví dụ

### 1. Lấy token của trang, gọi API, so với màn hình

```ts
const token = await page.evaluate(() => sessionStorage.getItem('mini-ops.token'));
const response = await page.request.get('/api/feed/summary', {
  headers: { Authorization: `Bearer ${token}` },
});
expect(response.status()).toBe(200);
const summary = await response.json();
const shownRows = page.getByRole('table', { name: 'Orders' }).locator('tbody tr');
expect(summary.byStage['In Transit']).toBe(await shownRows.count());
```

### 2. Kiểm tra phiên đã lưu còn dùng được không (fixture `request`)

```ts
async function isStillValid(token: string, request: APIRequestContext): Promise<boolean> {
  const response = await request.get('/api/profile', { headers: { Authorization: `Bearer ${token}` } });
  return response.ok();
}
```

### 3. `fetch` trong Node: đừng tin "succeeded", đọc cả log

```ts
const response = await fetch(`${APP_URL}/api/ops/publish`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ topic, messages }),
});
if (!response.ok) throw new Error(`publishing to ${topic} failed: HTTP ${response.status}`);
const { runId } = await response.json();
const log = await (await fetch(`${APP_URL}/api/ops/publish/${runId}/log`)).json();
```

### 4. Ghép URL và header — thử ngay

```ts try
const APP_URL = 'http://127.0.0.1:4401';
const runId = 'r42';
const token = 'tok_ab12';
console.log(`${APP_URL}/api/ops/publish/${runId}/log`);
console.log({ Authorization: `Bearer ${token}` });
const body = JSON.stringify({ topic: 'sales-orders', messages: [{ id: 1 }] });
console.log(body, typeof body);   // fetch needs a string body
```

## So sánh nhanh

| | `page.request` / `request` | `fetch` |
|---|---|---|
| Hiểu đường dẫn ngắn `'/api/…'` (baseURL) | ✅ | ❌ cần URL đầy đủ |
| Status | `response.status()` (hàm) | `response.status` (thuộc tính) |
| Body JSON | `data: {...}` | `body: JSON.stringify(...)` + header Content-Type |
| Ném lỗi khi 4xx/5xx | ❌ (tự kiểm tra) | ❌ (tự kiểm tra `ok`) |

## Lỗi hay gặp

- **Quên header Authorization** → `401`. Cookie đi theo `page.request`, nhưng token trong sessionStorage thì không.
- **Viết `Bearer` thiếu khoảng trắng**: `` `Bearer${token}` `` → server từ chối.
- **Nghĩ request lỗi sẽ ném exception**: cả hai cách đều trả response bình thường với status 500. Luôn `expect(response.status()).toBe(200)` hoặc kiểm tra `ok`.
- **Trộn kiểu**: `fetch(...).status()` → `TypeError: status is not a function`; `page.request` thì ngược lại.
- **Dùng `fetch('/api/...')`** với đường dẫn ngắn → `TypeError: Invalid URL`.
- **API trả 200 không có nghĩa là đã làm xong**: một tác vụ chạy nền có thể "thành công" mà không ghi gì. Đọc lại kết quả (log, trạng thái) để chắc.
