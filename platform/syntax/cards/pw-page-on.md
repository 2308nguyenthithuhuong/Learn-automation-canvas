---
id: pw-page-on
title: page.on(event, handler) — lắng nghe những gì trang "kể" trong lúc chạy
cat: B
summary: Đăng ký một hàm được gọi mỗi khi trang phát ra sự kiện (console, pageerror, response, websocket…); đăng ký TRƯỚC khi hành động.
related: pw-response, pw-websocket, pw-wait-for-response, pw-fixtures, pw-expect-poll, arrow-function
---

## Là gì

Trong lúc bạn click và đọc màn hình, trang còn làm nhiều việc "sau hậu trường": in thông báo ra console, gặp lỗi JavaScript, gọi API, mở websocket. Mỗi việc như vậy là một **sự kiện** (event). **`page.on('tên-sự-kiện', handler)`** đăng ký một **handler** (hàm xử lý) mà Playwright gọi **mỗi lần** sự kiện xảy ra.

Tester dùng nó để: gom lỗi console, phát hiện API trả 500, đọc dữ liệu từ websocket — những lỗi mà màn hình vẫn trông "bình thường".

| Sự kiện | Handler nhận | Hay dùng |
|---|---|---|
| `'console'` | `msg` — `msg.type()` (`'log'`, `'error'`…), `msg.text()` | gom lỗi console |
| `'pageerror'` | `error` — `error.message` | lỗi JavaScript không ai bắt (trang "crash" một phần) |
| `'response'` | `response` — xem [response](#/syntax/pw-response) | API lỗi ≥ 400, đọc header |
| `'websocket'` | `socket` — xem [websocket](#/syntax/pw-websocket) | đọc frame realtime |
| `'request'`, `'requestfailed'` | `request` | yêu cầu mạng, yêu cầu hỏng |

## Cú pháp

```ts
page.on('console', (msg) => { /* ... */ });
page.on('pageerror', (error) => { /* ... */ });
page.on('response', (response) => { /* ... */ });
// none of these needs await: they only register a function
```

## Ví dụ

### 1. Gom mọi vấn đề trong lúc trang tải

```ts
const consoleErrors: string[] = [];
const pageErrors: string[] = [];
const failed: string[] = [];

page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('response', (response) => {
  if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
});

await page.goto('/');            // listeners are in place BEFORE the page loads

// Events keep arriving after goto: wait for them, do not read the arrays once.
await expect.poll(() => failed.length, { timeout: 15_000 }).toBe(2);
expect(consoleErrors).toContain('analytics beacon unavailable');
await expect.poll(() => pageErrors, { timeout: 15_000 }).toContain('legend widget failed to render');
```

### 2. Đặt trong fixture để mọi test đều có

Project mẫu làm đúng việc này trong fixture `problems` (xem [fixtures](#/syntax/pw-fixtures)): fixture đăng ký ba `page.on` trước khi test bắt đầu, test chỉ việc đọc `problems.consoleErrors`.

### 3. Mô phỏng cách handler hoạt động — thử ngay

```ts try
// A tiny event emitter: the same idea as page.on
const handlers: Record<string, ((x: string) => void)[]> = {};
const on = (event: string, fn: (x: string) => void) => (handlers[event] ??= []).push(fn);
const emit = (event: string, x: string) => (handlers[event] ?? []).forEach((fn) => fn(x));

const errors: string[] = [];
emit('console', 'too early');               // nobody listens yet → lost
on('console', (text) => errors.push(text));
emit('console', 'beacon unavailable');
emit('console', 'legend failed');
console.log(errors);                        // only the two after `on`
```

## Lỗi hay gặp

- **Đăng ký SAU `page.goto`**: sự kiện đã xảy ra trong lúc tải trang thì không ai nghe → mảng rỗng. Luôn `page.on(...)` **trước** hành động gây ra sự kiện (ví dụ 3 cho thấy vì sao).
- **Đọc mảng ngay một lần**: response và lỗi có thể đến muộn hơn lúc `goto` xong. Dùng [expect.poll](#/syntax/pw-expect-poll).
- **`await page.on(...)`**: không sai nhưng vô nghĩa; `on` không chờ gì cả.
- **Viết `msg.type === 'error'`**: `type` là hàm, phải gọi `msg.type()`. Tương tự `msg.text()`, `response.status()`.
- **Không lọc nhiễu**: app thật luôn có vài lỗi "vô hại". Lọc bằng một danh sách có chú thích, đừng bỏ qua toàn bộ.
- **Muốn chờ đúng MỘT response**: dùng [page.waitForResponse](#/syntax/pw-wait-for-response) thay vì `page.on` + biến cờ.
