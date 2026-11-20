# B8-05 — `page.on`: nghe console, pageerror và response

Ngoài thao tác và kiểm tra, test còn có thể **nghe** những gì trang làm. [B] `page.on(event, handler)` đăng ký một **listener** (hàm lắng nghe) được gọi mỗi khi sự kiện xảy ra:

| Sự kiện | Khi nào | Handler nhận |
|---|---|---|
| `'console'` | trang gọi `console.log/error/...` | `msg` — `msg.type()` (`'error'`, `'log'`…), `msg.text()` |
| `'pageerror'` | lỗi JavaScript **không ai bắt** trong trang | `error` — `error.message` |
| `'response'` | mỗi response HTTP trang nhận | `response` — `response.status()`, `response.url()` |

```ts
const failed: string[] = [];
page.on('response', (response) => {
  if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
});
await page.goto('/');            // listeners first, THEN navigate
```

Hai điều quan trọng:

1. **Gắn listener trước** `page.goto`. Sự kiện đã xảy ra rồi thì listener gắn sau không bao giờ thấy.
2. Handler chạy **bất đồng bộ**, lúc sự kiện tới. Ngay sau `goto`, các request chạy sau (ví dụ sau khi đăng nhập) có thể chưa về. Chờ điều kiện bằng [B] `expect.poll(() => failed.length).toBe(2)` (B5), đừng ngủ cứng.

Trong bộ test doanh nghiệp thật, một fixture chung thường làm đúng việc này cho mọi test, rồi lọc bỏ **nhiễu đã biết** (lỗi luôn xuất hiện, không liên quan tới test). Mini Ops có một nhiễu như vậy: dòng console `analytics beacon unavailable` ở mọi trang.

## Đề bài

Trong bài này trang Live feed gọi một endpoint hỏng **2 lần** sau khi đăng nhập, và một widget ném lỗi không ai bắt.

1. Listener `console` đã viết sẵn (gom lỗi console vào `consoleErrors`).
2. Gắn listener `response`: mỗi response có `status() >= 400` thì
   - thêm `` `${status} ${url}` `` vào `failed`
   - in ra `` console.log(`[http ${status}] ${url}`) ``
3. Gắn listener `pageerror`: thêm `error.message` vào `pageErrors`.
4. Phần kiểm tra cuối đã viết sẵn: đúng 2 response lỗi, đều là `500 .../api/broken`; có lỗi console `analytics beacon unavailable`; có page error `legend widget failed to render`.

## Kiểm tra ẩn

- Luật: có `page.on('response'`, `page.on('pageerror'`, so sánh `status() >= 400`; không dùng `waitForTimeout`.
- Output của test có dòng `[http 500] <url>/api/broken`.
