---
id: pw-wait-for-timeout
title: page.waitForTimeout(ms) — ngủ cố định, phương án cuối cùng
cat: B
summary: Dừng test đúng ms mili-giây bất kể trang ra sao; gần như luôn có cách tốt hơn, chỉ dùng cho khoảng nghỉ có chủ đích.
related: pw-wait-for, pw-web-first-assertions, pw-expect-poll, pw-to-pass, pw-to-have-text, promise
---

## Là gì

**`page.waitForTimeout(ms)`** bắt test **ngủ** đúng `ms` mili-giây (1000 ms = 1 giây), không quan tâm trang đã sẵn sàng hay chưa.

Vấn đề: bạn đang **đoán** thời gian.
- Đoán ngắn quá → trên máy chậm (hay môi trường CI bận) test fail.
- Đoán dài quá → mọi lần chạy đều phí thời gian, dù app đã xong từ lâu.

Cách đúng là **chờ điều kiện**, không chờ thời gian: [web-first assertion](#/syntax/pw-web-first-assertions), [waitFor](#/syntax/pw-wait-for), [expect.poll](#/syntax/pw-expect-poll). Chúng xong **ngay khi** điều kiện đúng.

## Cú pháp

```ts
await page.waitForTimeout(500);   // sleep 0.5 s — last resort
```

## Ví dụ: thay bằng điều kiện

```ts
// ✘ guesses: too short on a slow machine, too long on a fast one
await page.waitForTimeout(8_000);
expect(await page.locator('#active-stage').innerText()).toBe('Order Confirmed');

// ✔ waits for the condition, done as soon as it is true (at most 15 s)
await expect(page.locator('#active-stage')).toHaveText('Order Confirmed', { timeout: 15_000 });
```

## Khi nào chấp nhận được

Khi bạn **cố ý** muốn một khoảng nghỉ, không phải để chờ app:
- Khoảng nghỉ ngắn **giữa hai lần đọc** để chứng minh một giá trị **giữ nguyên** (không đổi) trong một khoảng thời gian.
- Gõ chậm mô phỏng người dùng, hay debug tạm thời (xoá trước khi nộp).

Ví dụ "trạng thái phải giữ là Open trong 3 giây" — ở đây việc chờ là chính điều cần kiểm tra:

```ts
const status = page.locator('#order-status');
const end = Date.now() + 3_000;
do {
  expect(await status.innerText(), 'Order Status changed while it had to stay Open').toBe('Open');
  await page.waitForTimeout(250);   // a short pause between two reads
} while (Date.now() < end);
```

Cùng ý tưởng bằng JavaScript thuần (thay `waitForTimeout` bằng `setTimeout` trong một promise):

```ts try
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const start = Date.now();
let reads = 0;
do {
  reads += 1;                 // read the value here
  await sleep(100);
} while (Date.now() - start < 500);
console.log(`read ${reads} times in ~500 ms`);
```

## Lỗi hay gặp

- **Dùng để "sửa" test flaky**: chỉ che lỗi, không sửa. Tìm điều kiện thật mà test cần chờ.
- **Quên `await`**: `page.waitForTimeout(1000);` không chờ gì cả.
- **Cộng dồn**: năm chỗ `waitForTimeout(2000)` là 10 giây mỗi lần chạy, nhân với hàng trăm test.
