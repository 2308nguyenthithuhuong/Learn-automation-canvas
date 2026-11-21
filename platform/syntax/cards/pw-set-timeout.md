---
id: pw-set-timeout
title: test.setTimeout(ms) — đổi ngân sách thời gian của một test
cat: B
summary: test.setTimeout đặt lại thời gian tối đa cho test đang chạy (gồm hook và fixture); phải lớn hơn tổng các lần chờ bên trong.
related: pw-timeouts, pw-config, pw-step, pw-test
---

## Là gì

Mỗi test có một **ngân sách thời gian** (test timeout), mặc định lấy từ `timeout` trong config, ví dụ 30 giây. Hết ngân sách, Playwright dừng test và báo:

```
Test timeout of 30000ms exceeded.
```

Một số test **chính đáng** cần lâu hơn: chờ một báo cáo chạy 9 giây, chờ dữ liệu được xử lý ở backend. `test.setTimeout(ms)` cho **riêng test đó** một ngân sách mới, không làm chậm các test khác.

Quy tắc vàng: **ngân sách của test ≥ tổng mọi lần chờ bên trong** (các `timeout` của expect, của poll, của goto…). Nếu không, test hết giờ trước khi assertion kịp báo lỗi có ý nghĩa.

## Cú pháp

```ts
test('...', async ({ page }) => {
  test.setTimeout(60_000);        // gọi ở ĐẦU test
  ...
});

test.beforeEach(async ({}, testInfo) => {
  testInfo.setTimeout(testInfo.timeout + 30_000);   // cộng thêm cho mọi test của file
});

test.slow();                      // nhân ba ngân sách mặc định
```

## Ví dụ

```ts
test('the daily report finishes', async ({ page }) => {
  // Báo cáo mất ~9 s: hơn ngân sách mặc định của project này.
  test.setTimeout(30_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run report' }).click();
  await expect(page.locator('#report-status')).toHaveText('Report ready', { timeout: 20_000 });
});
```

Kết hợp với `test.step` cho một quy trình nhiều bước dài:

```ts
test('publish and wait for processing', async ({ page }) => {
  test.setTimeout(120_000);                         // ≥ 15 s + 90 s + phần còn lại
  await test.step('publish', async () => { ... });  // tới 15 s
  await test.step('wait until processed', async () => {
    await expect.poll(readStatus, { timeout: 90_000 }).toBe('Done');
  });
});
```

Tính ngân sách:

```ts try
const budgets = { publish: 15_000, processing: 90_000, verify: 5_000 };
const needed = Object.values(budgets).reduce((a, b) => a + b, 0);
const margin = 10_000;
console.log(`test.setTimeout(${needed + margin})`);   // test.setTimeout(120000)
```

## Lỗi hay gặp

- **Tăng `{ timeout: 90_000 }` cho poll nhưng quên `test.setTimeout`** → test chết ở 30 s với "Test timeout exceeded", bạn không bao giờ thấy thông báo của poll.
- **Gọi `test.setTimeout` ở cuối test**: các bước trước đã chạy với ngân sách cũ. Đặt ở dòng đầu.
- **Đặt `test.setTimeout(0)`**: nghĩa là **không giới hạn**, một test treo sẽ treo mãi. Tránh.
- **Dùng setTimeout để che lỗi chờ sai**: nếu thứ bạn chờ không bao giờ xảy ra, ngân sách lớn chỉ làm test fail chậm hơn.
- **Nhầm với `setTimeout` của JavaScript** (hẹn giờ chạy hàm): `test.setTimeout` là chuyện khác hoàn toàn.
