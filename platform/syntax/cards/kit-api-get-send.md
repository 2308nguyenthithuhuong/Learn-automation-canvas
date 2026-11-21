---
id: kit-api-get-send
title: readAppConfig / apiGet / apiSend — gọi API của app với phiên của trang
cat: C
summary: readAppConfig đọc window.APP_CONFIG (apiBaseUrl, environment); apiGet và apiSend gọi API của app tại apiBaseUrl với bearer token hiện tại của trang, trả về APIResponse của Playwright.
related: kit-access-token, kit-find-dashboard, kit-open-authenticated-app, pw-request, pw-evaluate, template-literal, json
---

## Là gì

Nhiều lúc test cần hỏi **server** chứ không hỏi giao diện: "vai trò này được thấy những dashboard nào?", "đánh dấu ưu tiên đơn này giúp tôi" (giả làm một đồng nghiệp). Gọi API nhanh và chắc hơn bấm qua nhiều màn hình.

Ba helper:

- **`readAppConfig(page)`** — app công bố cấu hình lúc chạy trên `window.APP_CONFIG`: `{ apiBaseUrl, environment }`. Đọc nó thay vì viết cứng địa chỉ API.
- **`apiGet(page, path)`** — `GET` tới `apiBaseUrl + path`, có header `Authorization: Bearer <token>`.
- **`apiSend(page, method, path, data)`** — `POST` hoặc `PUT` có thân (body) JSON, cùng header.

Cả hai trả về **`APIResponse`** của Playwright ([request](#/syntax/pw-request)): `response.status()`, `response.ok()`, `await response.json()`.

## Cú pháp

```ts
import { apiGet, apiSend, readAppConfig } from '@utils/app';

readAppConfig(page: Page): Promise<{ apiBaseUrl: string; environment: string }>
apiGet(page: Page, path: string): Promise<APIResponse>
apiSend(page: Page, method: 'POST' | 'PUT', path: string, data: unknown): Promise<APIResponse>

const response = await apiGet(page, 'ops/dashboards');        // path WITHOUT a leading slash
const body = await response.json();
```

## Bên trong — từng bước

`readAppConfig`:

1. `page.evaluate(() => window.APP_CONFIG)` ([evaluate](#/syntax/pw-evaluate)) — đọc object trong trình duyệt và mang về test.

`apiGet` / `apiSend`:

1. `const { apiBaseUrl } = await readAppConfig(page)` — ví dụ `'http://127.0.0.1:4401/api/'`.
2. `await accessToken(page)` — token **hiện tại** ([accessToken](#/syntax/kit-access-token)).
3. `page.request.get(url, { headers })` hoặc `page.request.fetch(url, { method, data, headers })`. `page.request` dùng chung cookie với trang nhưng **không** tự thêm bearer token, nên phải tự đặt header.
4. Trả response nguyên vẹn — **không** ném khi mã là 4xx/5xx. Kiểm tra mã là việc của bạn.

```ts try
const apiBaseUrl = 'http://127.0.0.1:4401/api/';
for (const path of ['ops/dashboards', '/ops/dashboards', 'ops/orders/so-10004']) {
  console.log(`${apiBaseUrl}${path}`);
}
// the second one has a double slash: write paths without a leading "/"
```

## Ví dụ

Hỏi server những dashboard một vai trò được thấy:

```ts
const response = await apiGet(page, 'ops/dashboards');
expect(response.ok(), `dashboard lookup failed: ${response.status()}`).toBe(true);
const names = ((await response.json()).value as { name: string }[]).map((d) => d.name);
expect(names, 'a read-only user should only get Sales Orders').toEqual(['Sales Orders']);
```

Giả làm đồng nghiệp chạy một action trong lúc panel của bạn đang mở:

```ts
const response = await apiSend(page, 'POST', 'ops/actions/mark_prioritized/run', {
  orderId: 'so-10001', fields: { Reason: 'Customer Escalation' },
});
expect(response.status(), 'the backend refused the action').toBe(202);
```

Đọc một đơn đã seed: `await apiGet(page, \`ops/orders/so-${number.toLowerCase()}\`)`.

## Bẫy nó chặn giúp bạn

- **Viết cứng URL API**: mỗi môi trường một địa chỉ. `apiBaseUrl` đến từ chính app.
- **Gọi với token cũ** sau khi đổi vai trò: token được đọc lại ở mỗi lời gọi.

## Lỗi hay gặp

- **Không kiểm tra mã trạng thái**: `await response.json()` của một trang lỗi 401/500 có thể ném lỗi JSON khó hiểu. `expect(response.status(), '…').toBe(200)` trước.
- **Đường dẫn bắt đầu bằng `/`** → `…/api//ops/…`. Viết `'ops/dashboards'`.
- **Gọi trước khi đăng nhập** → `accessToken` ném "not signed in". Gọi sau `openAuthenticatedApp`.
- **Dùng API để kiểm tra điều mà test case nói là trên màn hình**: API chứng minh server; nếu yêu cầu là "người dùng thấy", vẫn phải kiểm tra trên giao diện.
- **Quên `await response.json()`**: thiếu `await` → bạn có một Promise, không phải dữ liệu.
