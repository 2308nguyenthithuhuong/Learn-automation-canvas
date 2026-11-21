---
id: pw-wait-for-response
title: page.waitForResponse(predicate, { timeout }) — chờ đúng một câu trả lời mạng
cat: B
summary: Trả về một Promise hoàn thành khi trang nhận được response đầu tiên thoả điều kiện; tạo Promise TRƯỚC hành động gây ra request.
related: pw-response, pw-page-on, pw-request, pw-timeouts, promise, async-await
---

## Là gì

Khi bạn bấm "Load orders", trình duyệt gửi một **request** (yêu cầu) lên server và nhận về một **response** (câu trả lời). Màn hình có thể vẽ xong trước khi response quan trọng về, hoặc vẽ dữ liệu cũ. **`page.waitForResponse(predicate)`** cho bạn chờ **chính xác** response mình cần.

`predicate` (hàm điều kiện) nhận từng response và trả `true` khi đó là cái bạn chờ. Nó có thể là `async`.

## Cú pháp

```ts
// 1. start waiting (no await yet!)
const responsePromise = page.waitForResponse((response) => điềuKiện(response), { timeout: 20_000 });
// 2. do the action that triggers the request
await page.getByRole('button', { name: 'Load orders' }).click();
// 3. now await it
const response = await responsePromise;
```

Cũng nhận một chuỗi URL hoặc regex thay vì hàm: `page.waitForResponse(/\/api\/orders/)`.

## Ví dụ

### 1. Chờ lời gọi API đầu tiên có token

```ts
const authenticated = page.waitForResponse(
  (response) =>
    new URL(response.url()).pathname.startsWith('/api/') &&
    !!response.request().headers()['authorization'] &&
    response.status() === 200,
  { timeout: 20_000 },
);
await page.goto('/');
await signIn(page);
const response = await authenticated;
console.log(`first authenticated call: ${new URL(response.url()).pathname}`);
```

### 2. Predicate async + tránh "unhandled rejection"

```ts
const authenticated = page.waitForResponse(
  async (r) => r.url().includes('/api/') && r.ok() && !!(await r.request().headerValue('authorization')),
  { timeout: 30_000 },
);
authenticated.catch(() => {});  // if a later step throws first, this promise must not crash the run on its own
await page.goto(path);
// ...
await authenticated;            // still fails the test here if it timed out
```

### 3. Thứ tự quan trọng — thử ngay

```ts try
// A fake "network" that answers 50 ms after the click.
let listeners: ((url: string) => void)[] = [];
const waitForResponse = (match: string) => new Promise<string>((resolve, reject) => {
  listeners.push((url) => url.includes(match) && resolve(url));
  setTimeout(() => reject(new Error('Timeout waiting for response')), 300);
});
const click = () => setTimeout(() => listeners.forEach((fn) => fn('/api/orders')), 50);

const good = waitForResponse('/api/orders');   // 1. wait first
click();                                       // 2. act
console.log('right order:', await good);

listeners = [];
click();                                       // act first...
await new Promise((r) => setTimeout(r, 100));  // ...the response already came and went
try { await waitForResponse('/api/orders'); } catch (e) { console.log('wrong order:', (e as Error).message); }
```

## Lỗi hay gặp

- **`await` ngay khi tạo**: `await page.waitForResponse(...)` rồi mới click → treo tới timeout, vì request chỉ xảy ra sau click. Tạo Promise trước, `await` sau hành động.
- **Tạo sau hành động**: response có thể đã về trước khi bạn bắt đầu chờ → timeout (ví dụ 3).
- **So sánh URL đầy đủ**: `response.url()` có cả `http://host:port` và query. Dùng `includes`, regex, hoặc `new URL(r.url()).pathname`.
- **Predicate quá rộng**: `r.url().includes('/api/')` có thể khớp một API khác về sớm hơn. Thêm điều kiện status, method, header.
- **Quên `{ timeout }`**: mặc định là timeout của test; với app chậm hãy đặt rõ.
- **Promise bị bỏ rơi**: nếu một bước giữa chừng ném lỗi, Promise chờ response sau đó hết hạn mà không ai `await` → "unhandled rejection". Gắn `.catch(() => {})` như ví dụ 2.
