---
id: pw-to-pass
title: expect(async () => {…}).toPass() — thử lại cả một khối
cat: B
summary: Chạy lại một khối code (hành động + assertion) cho tới khi khối đó không còn ném lỗi, hoặc hết thời gian.
related: pw-expect-poll, pw-page-assertions, pw-timeouts, pw-web-first-assertions, async-await, arrow-function, try-catch-finally
---

## Là gì

Đôi khi chờ thôi chưa đủ, mà phải **làm lại**: link đôi khi nuốt mất cú bấm đầu, panel không tự cập nhật nên phải mở lại hàng, một bảng chỉ làm mới khi bấm Refresh. **`toPass`** nhận một **hàm async** (hàm có `await` bên trong) và **chạy lại cả hàm** cho tới khi nó chạy hết mà không có lỗi nào.

Một lần chạy của hàm = một **lần thử** (attempt). Bất kỳ `expect` nào trong hàm sai → lần thử đó hỏng → Playwright chờ một chút rồi thử lại.

## Cú pháp

```ts
await expect(async () => {
  // action(s) to redo
  // expect(s) that must all hold
}).toPass({
  timeout: 20_000,           // ALL attempts together (default 0 = no limit!)
  intervals: [1_000],        // pause between attempts (optional)
});
```

## Ví dụ

Link nuốt cú bấm: thử lại "bấm + URL đổi". Mỗi lần thử cho URL 3 s, tổng cộng 20 s.

```ts
const link = page.getByRole('link', { name: 'Open order SO-10042' });
await expect(async () => {
  await link.click();
  await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });
}).toPass({ timeout: 20_000 });
```

Panel không tự làm mới: mở lại hàng ở mỗi lần thử, rồi đọc.

```ts
await expect(async () => {
  await openFirstRow(page, grid);
  expect(await rowDetailValue(page, 'Is Prioritized'), 'not prioritized yet').toBe('Yes');
}).toPass({ timeout: 30_000, intervals: [1_000] });
```

Mô phỏng cách `toPass` thử lại (JavaScript thuần):

```ts try
let clicks = 0;
async function attempt() {
  clicks += 1;                                  // the "action"
  if (clicks < 3) throw new Error('URL did not change');   // a failing expect
}

async function toPass(fn: () => Promise<void>, timeout: number, interval: number) {
  const end = Date.now() + timeout;
  while (true) {
    try { await fn(); return; }
    catch (e) {
      console.log('attempt failed:', (e as Error).message);
      if (Date.now() > end) throw e;
      await new Promise((r) => setTimeout(r, interval));
    }
  }
}
await toPass(attempt, 2000, 100);
console.log('passed after', clicks, 'attempts');
```

## Hai timeout lồng nhau

- `timeout` **bên trong** (của `toHaveURL`, của `click`): một lần thử được chờ bao lâu. Phải **ngắn**, nếu không lần thử đầu đã ăn hết thời gian.
- `timeout` **của `toPass`**: tổng thời gian cho mọi lần thử. Phải **lớn hơn** vài lần thử cộng lại.

Đặt `timeout` của test (`test.setTimeout`) ≥ tổng các ngân sách này.

## So với expect.poll

Chỉ cần **đọc lại** một giá trị → [expect.poll](#/syntax/pw-expect-poll). Cần **làm lại hành động** hoặc kiểm tra **nhiều thứ cùng lúc** → `toPass`.

## Lỗi hay gặp

- **Không đặt `timeout`**: mặc định của `toPass` là **0 = thử mãi**, tới khi cả test hết giờ. Luôn đặt `{ timeout }`.
- **Assertion bên trong dùng timeout mặc định dài**: một lần thử chờ 5 s rồi mới hỏng; chỉ kịp vài lần thử. Đặt timeout ngắn cho assertion bên trong.
- **Hành động không lặp lại an toàn** (tạo đơn mới, gửi yêu cầu duyệt): mỗi lần thử tạo thêm một bản. Chỉ đặt vào `toPass` những hành động lặp lại được.
- **Quên `async`/`await`**: `expect(() => { link.click(); })` — `click` không được chờ, lần thử "pass" ngay mà chưa làm gì.
