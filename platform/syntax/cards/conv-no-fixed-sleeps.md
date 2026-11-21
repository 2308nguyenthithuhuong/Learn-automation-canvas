---
id: conv-no-fixed-sleeps
title: Quy ước — không chờ cứng (waitForTimeout), hãy chờ một điều kiện
cat: C
summary: Một lần ngủ cố định vừa làm test chậm khi app nhanh vừa làm test fail khi app chậm; thay bằng chờ một điều kiện (web-first assertion, expect.poll, toPass, holdsFor).
related: pw-wait-for-timeout, pw-web-first-assertions, pw-expect-poll, pw-to-pass, kit-holds-for, set-timeout, conv-timeout-budget
---

## Là gì

"Chờ cứng" (fixed sleep) là ngủ một khoảng cố định: `await page.waitForTimeout(3000)` hay `await new Promise((r) => setTimeout(r, 3000))`. Nó dựa trên một **đoán mò**: "3 giây là đủ".

- App nhanh (0,5 s) → bạn phí 2,5 s, nhân với hàng trăm test.
- App chậm hôm nay (máy CI bận, 4 s) → test fail, dù app không có lỗi. Đó là test **chập chờn** (flaky).
- Khi fail, thông báo là của **bước sau** ("no Active Stage field"), không nói gì về việc đã chờ cái gì.

Quy ước: không có `waitForTimeout` trong spec. Thay mỗi lần ngủ bằng **điều kiện bạn thật sự đang chờ**:

| Bạn đang chờ… | Dùng |
|---|---|
| một phần tử hiện/đổi chữ | [web-first assertion](#/syntax/pw-web-first-assertions): `await expect(locator).toHaveText(...)` |
| một giá trị đọc bằng code | [`expect.poll(fn).toBe(...)`](#/syntax/pw-expect-poll) |
| một thao tác phải làm lại (mở lại hàng) | [`expect(async () => {…}).toPass()`](#/syntax/pw-to-pass), `panelWhen`, `stateWhen` |
| "điều gì đó **không** xảy ra trong 20 s" | [`holdsFor(page, ms, check)`](#/syntax/kit-holds-for) |
| grid tải xong | `waitForGridBody(scope)` |

Ngoại lệ hợp lệ duy nhất: **nhịp lấy mẫu** bên trong một helper chờ điều kiện (ví dụ `holdsFor` kiểm tra mỗi 500 ms). Khi đó phải có comment nói rõ đó là nhịp, không phải chờ app.

## Cú pháp

```ts
// ✘ a guess
await page.waitForTimeout(3_000);
expect(await rowDetailValue(page, 'Active Stage')).toBe('In Transit');

// ✔ the condition
await panelWhen(page, grid, (v) => v['Active Stage'] === 'In Transit', `${SO} is not In Transit yet`, 30_000);
```

## Ví dụ — vì sao điều kiện thắng

```ts try
const runs = [500, 1200, 2800, 4100];   // how long the app took on four runs (ms)
const SLEEP = 3_000;
for (const took of runs) {
  const sleep = took <= SLEEP ? `pass after ${SLEEP} ms (wasted ${SLEEP - took})` : 'FAIL (flaky)';
  const condition = `pass after ~${took} ms`;
  console.log(`app took ${took} ms → sleep: ${sleep} | condition: ${condition}`);
}
```

## Lỗi hay gặp

- **"Chỉ thêm 1 giây cho chắc"** sau một cú bấm → che một lần chờ thiếu; một ngày nào đó 1 giây không đủ.
- **Đổi `waitForTimeout` thành `setTimeout` trong Promise** → vẫn là chờ cứng, chỉ khó thấy hơn.
- **Ngủ để khẳng định điều gì đó không xảy ra** (`waitForTimeout(5000)` rồi `not.toBeVisible()`) → chỉ kiểm tra một thời điểm. Dùng `holdsFor`, kiểm tra suốt cả khoảng.
- **Dùng `expect.poll` mà không có `timeout` hợp lý** → chờ mặc định 5 s, có thể quá ngắn cho việc enrichment chạy nền. Đặt timeout theo nghiệp vụ, và cộng vào [ngân sách](#/syntax/conv-timeout-budget).
