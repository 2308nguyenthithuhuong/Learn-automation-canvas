---
id: pw-page-goto
title: page.goto(url) — mở một địa chỉ trong tab trình duyệt
cat: B
summary: Điều hướng tab (page) tới một URL và chờ trang tải xong; đường dẫn tương đối được ghép với baseURL trong config.
related: pw-wait-for-url, pw-page-assertions, pw-config, pw-timeouts, async-await
---

## Là gì

**`page`** là một tab trình duyệt mà Playwright tạo sẵn cho mỗi test. **`page.goto(url)`** giống như bạn gõ địa chỉ vào thanh URL rồi bấm Enter: trình duyệt mở trang đó, và Playwright **chờ** trang tải xong (sự kiện `load`) rồi mới chạy lệnh tiếp theo.

Gần như mọi test đều bắt đầu bằng `page.goto(...)`: trước khi kiểm tra một đơn hàng hay một cảnh báo, bạn phải mở đúng màn hình.

**baseURL**: trong `playwright.config.ts` có `use.baseURL` (ví dụ `http://localhost:4401`). Khi bạn viết đường dẫn **tương đối** (bắt đầu bằng `/`), Playwright tự ghép: `'/'` → `http://localhost:4401/`. Nhờ vậy cùng một spec chạy được trên nhiều môi trường, chỉ cần đổi config.

## Cú pháp

```ts
await page.goto(url);                          // url tương đối ('/...') hoặc đầy đủ ('http://...')
await page.goto(url, { waitUntil, timeout });  // tuỳ chọn
// waitUntil: 'load' (mặc định) | 'domcontentloaded' | 'networkidle' | 'commit'
// timeout: số mili-giây; mặc định lấy navigationTimeout trong config
```

`page.goto` trả về một **Promise** (lời hứa sẽ có kết quả sau), nên luôn phải có `await` phía trước. Kết quả là đối tượng `Response` của trang (hoặc `null`), thường không cần dùng.

## Ví dụ

```ts
test('the home screen opens', async ({ page }) => {
  await page.goto('/');   // → baseURL + '/'
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});
```

Mở thẳng một màn hình có tham số trên URL (query string, phần sau dấu `?`):

```ts
await page.goto('/ops/dashboard?dashboardId=sales-overview');
await page.goto('/?rows=0&blankMs=2000');   // tham số điều khiển kịch bản của app luyện tập
```

Ghép URL từ biến bằng template literal (chuỗi có `${...}`) — phần này chạy được ngay:

```ts try
const dashboardId = 'sales-overview';
const path = `/ops/dashboard?dashboardId=${encodeURIComponent(dashboardId)}`;
console.log(path);   // /ops/dashboard?dashboardId=sales-overview

const base = 'http://localhost:4401';
console.log(new URL(path, base).href);   // đây là địa chỉ thật mà page.goto mở
```

## navigationTimeout

Nếu trang không tải xong trong thời gian cho phép, `page.goto` ném lỗi `Timeout ... exceeded`. Giới hạn đó là `navigationTimeout` trong `use` của config (project luyện tập: 15 s), hoặc tham số `timeout` của riêng lần gọi. Nó cũng áp dụng cho [`page.waitForURL`](#/syntax/pw-wait-for-url). Xem tổng quan ở [pw-timeouts](#/syntax/pw-timeouts).

```ts
await page.goto('/slow', { timeout: 30_000 });   // chỉ lần này được chờ 30 s
```

## Lỗi hay gặp

- **Quên `await`**: `page.goto('/')` không có `await` thì lệnh sau chạy khi trang chưa mở → lỗi khó hiểu. Luôn viết `await page.goto(...)`.
- **"Trang đã tải" không có nghĩa là "app đã sẵn sàng"**: ứng dụng một trang (SPA) thường còn gọi API và vẽ dữ liệu sau `load`. Đừng đọc dữ liệu ngay; hãy chờ bằng assertion web-first như `await expect(locator).toBeVisible()`.
- **Viết URL đầy đủ cứng trong spec** (`'http://localhost:4401/'`) → spec hỏng khi đổi môi trường. Dùng đường dẫn tương đối và để `baseURL` lo phần còn lại.
- **Quên dấu `/` đầu**: `'ops/dashboard'` được ghép theo quy tắc URL tương đối, có thể ra địa chỉ khác bạn nghĩ. Viết `'/ops/dashboard'`.
- **Dùng `waitUntil: 'networkidle'` cho mọi trang**: app có websocket hoặc gọi API định kỳ sẽ không bao giờ "yên lặng" → timeout. Giữ mặc định và chờ bằng assertion.
