---
id: pw-test-skip
title: test.skip(condition, reason) — bỏ qua test khi điều kiện đúng
cat: B
summary: test.skip đánh dấu test là "skipped" kèm lý do, ví dụ khi dữ liệu chỉ có trên một môi trường; còn có test.fixme, test.fail, test.only.
related: pw-test, pw-tags, pw-reporter, ts-union-literal
---

## Là gì

Có những test **không thể** chạy ở mọi nơi: đơn hàng mẫu chỉ có trên môi trường dev, tính năng chỉ có ở Chromium. Thay vì để test fail sai (gây nhiễu) hoặc xoá test, bạn **bỏ qua có lý do**: báo cáo ghi `skipped` cùng câu giải thích.

`test.skip(điềuKiện, lýDo)` gọi **trong thân test** (hoặc hook): nếu điều kiện là `true`, test dừng ngay và được đánh dấu skipped.

## Cú pháp

```ts
test('...', async ({ page }) => {
  test.skip(điềuKiện, 'lý do');       // điều kiện true → bỏ qua phần còn lại
  ...
});

test.skip('tên', async () => { ... });  // luôn bỏ qua test này
test.fixme('tên', async () => { ... }); // bỏ qua: "biết là hỏng, sẽ sửa"
test.fail();                            // trong test: mong test này FAIL (bug đã biết)
test.only('tên', async () => { ... });  // CHỈ chạy test này (dùng tạm khi debug)
```

## Ví dụ

```ts
import { ENVIRONMENT } from '@env';

test('the dev-only order is listed', async ({ page }) => {
  test.skip(ENVIRONMENT !== 'practice-dev', 'SO-29999 only exists on practice-dev');
  await page.goto('/');
  await expect(page.getByRole('cell', { name: 'SO-29999' })).toBeVisible();
});

test('download works', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'download dialog differs on webkit');
  ...
});
```

Báo cáo:

```
-  orders.spec.ts:3:5 › the dev-only order is listed  (skipped: SO-29999 only exists on practice-dev)
```

Điều kiện chỉ là một biểu thức boolean bình thường:

```ts try
const ENVIRONMENT = 'practice-test';
const shouldSkip = ENVIRONMENT !== 'practice-dev';
console.log(shouldSkip ? 'skipped: SO-29999 only exists on practice-dev' : 'runs');
```

## Skip hay fail?

- Test **không áp dụng** ở đây (thiếu dữ liệu, sai môi trường) → `skip` có lý do.
- Test **phải** chạy ở đây nhưng môi trường hỏng → để nó **fail**. Skip ở đây là giấu lỗi.
- Cả file chỉ dành cho một số môi trường → kiểm tra một lần ở `beforeAll` và báo lỗi rõ ràng (practice kit có hàm `automatedOn(...)` làm việc này).

## Lỗi hay gặp

- **Không ghi lý do**: `test.skip(cond)` → sau 3 tháng không ai biết vì sao test bị bỏ qua. Luôn ghi lý do.
- **Điều kiện ngược**: `test.skip(ENVIRONMENT === 'practice-dev', ...)` bỏ qua đúng nơi cần chạy. Đọc to lên: "bỏ qua **khi** không phải dev".
- **Quên `test.only` trong code** → khi chạy cả bộ, chỉ một test chạy. Nhiều project bật `forbidOnly` trong CI để chặn việc này.
- **Gọi `test.skip(cond, reason)` sau khi đã làm các bước tốn thời gian**: đặt nó ở **đầu** test.
