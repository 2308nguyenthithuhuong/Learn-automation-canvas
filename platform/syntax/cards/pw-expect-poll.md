---
id: pw-expect-poll
title: expect.poll(fn) — gọi lại một hàm cho tới khi giá trị đúng
cat: B
summary: Biến một giá trị bất kỳ (đọc từ trang, API, biến đếm) thành assertion có chờ, bằng cách gọi lại hàm theo chu kỳ.
related: pw-to-pass, pw-web-first-assertions, pw-value-assertions, pw-expect-message, pw-timeouts, pw-websocket, arrow-function, async-await
---

## Là gì

Web-first assertion chỉ nhận **locator** hoặc **page**. Còn những giá trị khác thì sao: một con số API trả về, số tin nhắn websocket đã nhận, một chữ đọc qua hàm tiện ích? Chúng là **giá trị**, không tự chờ.

**`expect.poll(fn)`** nhận một **hàm** (function) trả về giá trị. Playwright **gọi lại hàm đó nhiều lần** (polling — "thăm dò"), mỗi lần so kết quả với matcher, cho tới khi đúng hoặc hết `timeout`. Nhờ vậy giá trị thường cũng có hành vi "chờ" như web-first.

## Cú pháp

```ts
await expect.poll(() => value).toBe(expected);
await expect.poll(async () => readSomething(), { timeout: 15_000 }).toBe(expected);

await expect
  .poll(async () => readSomething(), {
    message: 'what this failure means',   // printed first when it fails
    intervals: [500, 1_000],              // wait 500 ms, then 1 s between later calls
    timeout: 15_000,                      // give up after 15 s in total
  })
  .toMatch(/regex/);
```

- Matcher sau `.poll(...)` là **value matcher**: `toBe`, `toEqual`, `toMatch`, `toBeGreaterThan`, `toContain`…
- Mặc định `timeout` = `expect.timeout` (5 s trong practice kit), `intervals` = `[100, 250, 500, 1000]` (số cuối lặp lại).
- Luôn `await`.

## Ví dụ

```ts
// the backend confirms the order after several seconds
const stage = page.locator('#active-stage');
await expect.poll(async () => stage.innerText(), { timeout: 15_000 }).toBe('Order Confirmed');

// a counter filled by a websocket listener
let keepalives = 0;
page.on('websocket', (ws) => ws.on('framereceived', () => { keepalives += 1; }));
await page.goto('/');
await expect.poll(() => keepalives, { timeout: 15_000 }).toBeGreaterThan(0);

// a value read by a helper, checked against a pattern
await expect.poll(() => readCellText(page, 2, 'Stage'), { message: 'row 2 never got a stage' }).toMatch(/^In /);
```

Mô phỏng cách poll làm việc (JavaScript thuần, đơn giản hoá):

```ts try
let calls = 0;
const read = () => { calls += 1; return calls < 4 ? 'Pending' : 'Order Confirmed'; };

async function poll(fn: () => string, expected: string, intervals: number[], timeout: number) {
  const end = Date.now() + timeout;
  for (let i = 0; Date.now() < end; i++) {
    const value = fn();
    console.log(`call ${calls}: ${value}`);
    if (value === expected) return;
    await new Promise((r) => setTimeout(r, intervals[Math.min(i, intervals.length - 1)]));
  }
  throw new Error('Timeout');
}
await poll(read, 'Order Confirmed', [50, 100], 2000);
console.log('passed after', calls, 'calls');
```

## Đọc log khi poll hết giờ

```
Error: Delivery Status never became Shipped

expect(received).toBe(expected)
Expected: "Shipped"
Received: "Awaiting carrier"
Call Log:
- Timeout 3000ms exceeded while waiting on the predicate
```

- Dòng đầu là `message` của bạn.
- **Received** là giá trị của **lần gọi cuối** — đó là thứ app thật sự hiển thị khi bạn bỏ cuộc.
- `Timeout …ms exceeded` → đã chờ đủ; tăng timeout chỉ khi bạn biết app *đúng* là chậm hơn thế.

## expect.poll vs toPass

| | `expect.poll(fn).toX()` | `expect(async () => {...}).toPass()` |
|---|---|---|
| Lặp lại | **một hàm đọc giá trị** | **cả một khối** (bấm, mở lại, nhiều expect) |
| Hàm trả về | giá trị để so | không cần trả gì, chỉ cần không ném lỗi |
| Dùng khi | chỉ cần **đọc** lại | phải **làm lại hành động** rồi mới đọc (mở lại hàng, bấm lại) |
| Mặc định timeout | `expect.timeout` | **0 = không giới hạn** → luôn đặt `timeout` |

Xem [toPass](#/syntax/pw-to-pass).

## Lỗi hay gặp

- **Truyền giá trị thay vì hàm**: `expect.poll(await stage.innerText())` chỉ đọc một lần. Phải là hàm: `expect.poll(() => stage.innerText())`.
- **Dùng poll cho locator** khi đã có matcher web-first: `expect.poll(() => loc.innerText()).toBe(x)` chạy được, nhưng `await expect(loc).toHaveText(x)` gọn hơn.
- **Hàm có tác dụng phụ** (bấm nút, gửi request ghi dữ liệu): bị gọi nhiều lần không kiểm soát. Hành động lặp lại thì dùng `toPass`.
- **Message sai chỗ**: `expect.poll(fn, 'msg')` sai; viết `{ message: 'msg' }`.
