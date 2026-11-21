---
id: kit-holds-for
title: holdsFor — chứng minh một điều KHÔNG xảy ra trong suốt một khoảng thời gian
cat: C
summary: Gọi lại một kiểm tra liên tục trong ms mili-giây; trả false ngay khi kiểm tra trả false (hoặc ném lỗi ra ngoài), true nếu nó đúng suốt cửa sổ — hình dạng đúng cho assertion phủ định. Kèm phiên bản tự viết holdsFor(check, ms) và settledItems.
related: kit-state-when, kit-read-row-alerts, kit-expect-alert, pw-not, pw-wait-for-timeout, conv-no-fixed-sleeps, conv-timeout-budget, while-loop, date-math, async-await
---

## Là gì

Nhiều yêu cầu là câu **phủ định**: "đơn tạo 1 ngày trước **không** có cảnh báo quá hạn", "sau khi gỡ liên kết, đơn **không** tự liên kết lại". Một assertion phủ định thông thường — `not.toBeVisible()`, hoặc đọc một lần rồi so sánh — **pass ngay ở lần đọc đầu**. Nó chỉ chứng minh thay đổi **chưa** tới, không chứng minh nó **sẽ không** tới.

**`holdsFor`** đọc đi đọc lại trong cả một cửa sổ thời gian. Nó chỉ trả `true` khi điều kiện đúng ở **mọi** lần đọc.

Một kiểm tra phủ định đúng cần ba thứ:
1. **Neo dương** (positive anchor): trước hết chứng minh bạn đang nhìn đúng đơn, đúng trạng thái (xem [stateWhen](#/syntax/kit-state-when)). Một panel trống cũng "không có cảnh báo".
2. **Cửa sổ đủ dài**: dài hơn thời điểm muộn nhất mà thay đổi có thể xảy ra (ví dụ chu kỳ enrichment + độ trễ liên kết).
3. **Mỗi lần đọc lấy dữ liệu mới**: panel không tự làm mới → mở lại hàng trong `check`.

## Cú pháp

```ts
import { holdsFor } from '@utils/loading';

const held: boolean = await holdsFor(
  page,
  ms: number,                       // the window
  check: () => Promise<unknown>,    // return false = broken; throw = fails the test at once
  every = 500,                      // pause between two checks
);
expect(held, '<what happened although it must not>').toBe(true);
```

## Bên trong — từng bước

1. `deadline = Date.now() + ms`.
2. Gọi `check()` một lần ngay. Trả `false` → `return false`.
3. Khi `Date.now() < deadline`: [`page.waitForTimeout(min(every, thời gian còn lại))`](#/syntax/pw-wait-for-timeout) — đây là **nhịp lấy mẫu** giữa hai lần đọc, không phải "chờ app" (vì thế không trái quy ước [không chờ cứng](#/syntax/conv-no-fixed-sleeps)); rồi gọi `check()` lại; `false` → `return false`.
4. Hết cửa sổ → `return true`.

Chú ý: chỉ đúng giá trị `false` mới là "hỏng". `check` trả `undefined` (không return gì) được coi là **ổn**. Nếu `check` **ném lỗi**, lỗi đi thẳng ra ngoài.

Mô phỏng bằng đồng hồ giả — chạy được:

```ts try
async function holdsFor(ms: number, check: () => Promise<unknown>, every = 50): Promise<boolean> {
  const deadline = Date.now() + ms;
  if ((await check()) === false) return false;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, Math.min(every, Math.max(0, deadline - Date.now()))));
    if ((await check()) === false) return false;
  }
  return true;
}
const start = Date.now();
const alertAppearsAt = 200;                                  // the "app" raises the alert after 200 ms
const noAlert = async () => Date.now() - start < alertAppearsAt;
console.log('one read :', await noAlert());                  // true  — proves nothing
console.log('100 ms   :', await holdsFor(100, noAlert));     // true  — window too short!
console.log('400 ms   :', await holdsFor(400, noAlert));     // false — caught
```

## Ví dụ

```ts
// Positive anchor first: the right order, in the state the rule talks about.
await stateWhen(page, grid, (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF')(s.alerts), `${SO} is not Pending Confirmation yet`);

const held = await holdsFor(page, 10_000, async () => {
  await openFirstRow(page, grid);                    // fresh data: the panel never refreshes
  await openDetailsTab(page, 'Alerts');
  return !(await readRowAlerts(page)).some((a) => a.code === 'PEND-OVERDUE');
});
expect(held, `${SO} (created 1 day ago) got PEND-OVERDUE`).toBe(true);
```

## Phiên bản tự viết (B5-09 / B5-10): `holdsFor(check, ms)`

Bài B5 cho bạn tự viết một phiên bản đơn giản hơn: `check` là một **assertion** (ném lỗi khi sai), không trả boolean.

```ts
async function holdsFor(check: () => Promise<void>, ms: number): Promise<void> {
  const end = Date.now() + ms;
  do {
    await check();                                              // throws when broken
    await new Promise((resolve) => setTimeout(resolve, 250));   // sampling rhythm, not a wait for the app
  } while (Date.now() < end);
}
await holdsFor(async () => {
  expect(await status.innerText(), 'Order Status changed while it had to stay Open').toBe('Open');
}, 5_000);
await expect(holdsFor(stillOpen, 5_000)).rejects.toThrow(/Order Status changed/);   // proving it CAN fail
```

Hai phiên bản khác nhau ở thứ tự tham số và cách báo hỏng — đọc kỹ chữ ký của hàm bạn đang dùng.

## settledItems — "danh sách đã ngừng thay đổi"

`settledItems(items, { timeout, quietMs })` (cũng ở `@utils/loading`) chờ menu có ít nhất một mục, rồi đọc chữ của các mục cho tới khi **hai lần đọc cách nhau `quietMs` giống nhau**. Dùng cho menu mà các mục mọc ra dần (danh sách role, picker dashboard).

## Bẫy nó chặn giúp bạn

- **Phủ định pass ở lần đọc đầu** — lỗi kinh điển nhất của assertion phủ định.
- **Đọc dữ liệu cũ** — `check` của bạn mở lại hàng ở mỗi lần.

## Lỗi hay gặp

- **Không có neo dương** → đọc nhầm đơn / panel trống mà vẫn `true`.
- **Cửa sổ ngắn hơn độ trễ của app** (ví dụ 2 s trong khi liên kết tới sau 4 s) → `true` mà không chứng minh gì.
- **`check` quên `return`** → luôn `undefined` → luôn "ổn".
- **Dùng `holdsFor` cho điều *phải* xảy ra** → dùng `expect.poll`/`toPass`/[stateWhen](#/syntax/kit-state-when).
- **Không cộng `ms` vào `test.setTimeout`** — test bị cắt giữa cửa sổ ([ngân sách](#/syntax/conv-timeout-budget)).
