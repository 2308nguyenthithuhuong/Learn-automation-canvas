---
id: pw-timeouts
title: Các loại timeout — test, expect, action, navigation
cat: B
summary: Playwright có nhiều "đồng hồ" chờ khác nhau; biết đồng hồ nào hết giờ giúp đọc lỗi đúng và sửa đúng chỗ.
related: pw-config, pw-set-timeout, pw-auto-waiting, pw-web-first-assertions, pw-reading-errors
---

## Là gì

**Timeout** (thời gian chờ tối đa) là số mili-giây (ms, 1000 ms = 1 giây) Playwright sẵn sàng chờ trước khi bỏ cuộc và báo lỗi. Playwright **không** chờ vô hạn: nếu nút không bao giờ hiện, test phải fail trong thời gian hợp lý.

Có bốn đồng hồ, lồng vào nhau:

| Tên | Đặt ở đâu | Áp dụng cho | Ví dụ giá trị |
|---|---|---|---|
| `timeout` | config, hoặc `test.setTimeout(ms)` | **cả một test** (gồm hooks `beforeEach`/`afterEach` và fixture) | 30 000 |
| `expect.timeout` | `expect: { timeout }` trong config | mỗi assertion web-first (`toBeVisible`, `toHaveText`…) | 5 000 |
| `actionTimeout` | `use: { actionTimeout }` | mỗi hành động `click`, `fill`, `check`… | 5 000 |
| `navigationTimeout` | `use: { navigationTimeout }` | `page.goto`, `waitForURL`, `reload` | 15 000 |

Đồng hồ lớn nhất là **timeout của test**: dù từng lệnh còn thời gian, khi cả test hết giờ thì mọi thứ dừng.

## Cú pháp

```ts
// Config — mặc định cho mọi test
export default defineConfig({
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: { actionTimeout: 5_000, navigationTimeout: 15_000 },
});

// Ghi đè cho MỘT lệnh
await page.getByRole('button', { name: 'Save' }).click({ timeout: 10_000 });
await expect(status).toHaveText('Report ready', { timeout: 20_000 });
await expect(page).toHaveURL(/view=order/, { timeout: 2_000 });
await page.goto('/', { timeout: 30_000 });

// Ghi đè cho MỘT test (đặt ở đầu test)
test.setTimeout(60_000);
```

## Ví dụ

```ts
test('the daily report finishes', async ({ page }) => {
  test.setTimeout(30_000);                       // báo cáo chạy ~9 s, cần ngân sách lớn hơn mặc định
  await page.goto('/');
  await page.getByRole('button', { name: 'Run report' }).click();
  // chỉ assertion này cần chờ lâu, không tăng expect.timeout cho mọi assertion
  await expect(page.locator('#report-status')).toHaveText('Report ready', { timeout: 20_000 });
});
```

Nhìn dòng lỗi để biết **đồng hồ nào** hết giờ:

```
Error: locator.click: Timeout 5000ms exceeded.          ← actionTimeout
Error: expect(locator).toHaveText(expected) failed ... Timeout: 5000ms   ← expect.timeout
Error: page.goto: Timeout 15000ms exceeded.             ← navigationTimeout
Test timeout of 30000ms exceeded.                       ← timeout của cả test
```

Ngân sách của test phải đủ cho **tổng** các lần chờ bên trong:

```ts try
const waits = { login: 5_000, openGrid: 15_000, reportReady: 20_000 };
const total = Object.values(waits).reduce((sum, ms) => sum + ms, 0);
const testTimeout = 30_000;
console.log(`worst case ${total} ms vs test timeout ${testTimeout} ms`);
console.log(total <= testTimeout ? 'ok' : 'test will time out first → raise test.setTimeout');
```

## Lỗi hay gặp

- **Tăng `timeout` của assertion lên 20 s nhưng test chỉ có 30 s tổng**, trong khi các bước trước đã tốn 15 s → báo "Test timeout of 30000ms exceeded" chứ không phải lỗi assertion. Tăng cả `test.setTimeout`.
- **Nhầm chỗ**: `click({ timeout })` chỉ đổi lệnh đó; `expect.timeout` ở config đổi mọi assertion.
- **Tăng timeout để chữa mọi lỗi**: nếu phần tử không bao giờ xuất hiện (locator sai, click bị app "nuốt"), chờ lâu hơn không giúp gì — chỉ làm test fail chậm hơn.
- **Dùng `waitForTimeout(ms)` thay cho timeout**: đó là ngủ cứng, không phải chờ điều kiện (xem [pw-wait-for-timeout](#/syntax/pw-wait-for-timeout)).
