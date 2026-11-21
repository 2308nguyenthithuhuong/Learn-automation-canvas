---
id: pw-websocket
title: page.on('websocket') + framereceived / framesent — đọc dữ liệu realtime
cat: B
summary: Lắng nghe kết nối websocket của trang và từng frame (gói tin) nhận về hoặc gửi đi; frame.payload là nội dung, thường là JSON.
related: pw-page-on, pw-expect-poll, pw-response, regexp, try-catch-finally
---

## Là gì

Một số màn hình (bảng realtime, lưới dữ liệu vẽ bằng canvas) không gọi API từng lần mà mở một **websocket**: một "đường ống" luôn mở giữa trình duyệt và server, hai bên gửi qua lại các **frame** (gói tin). Dữ liệu hàng của lưới thường đến theo đường này — nên đọc frame là cách đáng tin để biết **server đã gửi gì**, kể cả khi màn hình là canvas không đọc được chữ.

- `page.on('websocket', (socket) => …)` — được gọi mỗi khi trang **mở** một websocket.
- `socket.on('framereceived', (frame) => …)` — mỗi frame **server gửi tới** trang.
- `socket.on('framesent', (frame) => …)` — mỗi frame **trang gửi lên** server (ví dụ lệnh đăng ký với bộ lọc).
- `frame.payload` — nội dung frame (chuỗi, hoặc dữ liệu nhị phân). Viết `String(frame.payload)` cho chắc.
- Khác: `socket.url()`, `socket.on('close', …)`.

## Cú pháp

```ts
page.on('websocket', (socket) => {
  socket.on('framereceived', (frame) => {
    const text = String(frame.payload);
    // parse text, push what you need into an array declared in the test
  });
});
await page.goto('/');   // AFTER registering
```

## Ví dụ

### 1. Gom các hàng từ frame nhận về

Feed trong bài tập gửi nhiều tin JSON trong một frame, mỗi tin kết thúc bằng ký tự phân cách `\x1e`.

```ts
const RS = '\x1e';
const orders: string[] = [];
let completed = false;

page.on('websocket', (socket) => {
  socket.on('framereceived', (frame) => {
    for (const part of String(frame.payload).split(RS)) {
      if (!part.trim()) continue;
      const message = JSON.parse(part);
      if (message.type === 1 && message.target === 'Rows') orders.push(message.item.document.Attributes.order.Value);
      else if (message.type === 3) completed = true;
    }
  });
});

await page.goto('/');
await expect.poll(() => completed, { timeout: 15_000 }).toBe(true);
expect(orders.length).toBeGreaterThan(0);
```

### 2. Đọc bộ lọc trang gửi lên (framesent)

```ts
const filters: string[] = [];
page.on('websocket', (socket) => {
  socket.on('framesent', (frame) => {
    for (const part of String(frame.payload).split(RS)) {
      if (!part.trim()) continue;
      const message = JSON.parse(part);
      if (message.target !== 'Subscribe') continue;
      for (const argument of message.arguments ?? []) {
        const params = new URLSearchParams(String(argument.Query ?? '').split('?')[1] ?? '');
        filters.push(params.get('$filter') ?? '');
      }
    }
  });
});
await page.goto('/');
await page.getByLabel('Stage').selectOption('Delivered');
await expect.poll(() => filters.at(-1), { timeout: 15_000 }).toBe("stage eq 'Delivered'");
```

### 3. Tách và đọc một frame — thử ngay

```ts try
const RS = '\x1e';
const payload =
  '{"type":1,"target":"Rows","item":{"order":"SO-1"}}' + RS +
  '{"type":6}' + RS +
  '{"type":1,"target":"Rows","item":{"order":"SO-2"}}' + RS;

const orders: string[] = [];
let keepalives = 0;
for (const part of payload.split(RS)) {
  if (!part.trim()) continue;            // the text after the last RS is empty
  const message = JSON.parse(part);
  if (message.type === 1) orders.push(message.item.order);
  if (message.type === 6) keepalives += 1;
}
console.log(orders, 'keepalives:', keepalives);
```

## Lỗi hay gặp

- **Đăng ký sau `page.goto`**: websocket mở ngay khi trang tải; nghe muộn là mất kết nối đó và mọi frame của nó → mảng rỗng. `page.on('websocket')` luôn đứng **trước** `page.goto`.
- **`JSON.parse(frame.payload)` cả frame**: một frame có thể chứa nhiều tin nối nhau (hoặc phần rỗng cuối) → `SyntaxError: Unexpected token`. Tách theo ký tự phân cách và bỏ phần rỗng trước.
- **Đọc mảng ngay sau `goto`**: frame đến dần. Chờ bằng [expect.poll](#/syntax/pw-expect-poll); nếu poll hết giờ, log của nó in giá trị cuối cùng nhận được — xem ngay mảng có rỗng không (thường là do đăng ký muộn).
- **Nhầm hướng**: dữ liệu hàng là `framereceived`; lệnh đăng ký/bộ lọc của trang là `framesent`.
- **Tin keepalive**: server gửi định kỳ các tin "tôi còn sống" không có dữ liệu. Lọc theo `type`/`target`, đừng đếm mọi tin là một hàng.
