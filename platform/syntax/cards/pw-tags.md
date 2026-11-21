---
id: pw-tags
title: Tag — gắn nhãn @smoke cho test và lọc theo nhãn
cat: B
summary: Tag là nhãn bắt đầu bằng @ gắn vào test hoặc describe, dùng để lọc khi chạy (--grep) và để reporter đọc (test.tags, test.info().tags).
related: pw-test, pw-describe, pw-cli, pw-reporter, pw-test-info, array-literal
---

## Là gì

Một bộ test lớn có hàng trăm test. Bạn thường chỉ muốn chạy một nhóm: các test **smoke** (kiểm tra nhanh chức năng chính) trước khi deploy, hoặc mọi test của một tính năng. **Tag** (nhãn) là cách đánh dấu nhóm đó.

- Tag là một chuỗi **bắt đầu bằng `@`**, ví dụ `'@smoke'`, `'@orders'`.
- Gắn qua tuỳ chọn `{ tag }` của `test(...)` hoặc `test.describe(...)`. Một test có thể có nhiều tag (truyền một **mảng**).
- Tag của describe được **cộng dồn** cho mọi test bên trong.
- Khi chạy: `npx playwright test --grep @smoke` chỉ chạy test có tag đó.
- Trong code: `test.info().tags` (khi đang chạy test) và `test.tags` (trong reporter, xem [pw-reporter](#/syntax/pw-reporter)) cho bạn danh sách tag.

Tag còn dùng để **gắn mã truy vết**, ví dụ `@case:<id>` và `@steps:<ids>`, để reporter biết test này chứng minh cho test case nào, bước nào.

## Cú pháp

```ts
test(title, { tag: '@smoke' }, async ({ page }) => { ... });
test(title, { tag: ['@smoke', '@orders'] }, async ({ page }) => { ... });

test.describe(title, { tag: '@orders' }, () => {
  test(...);                       // test này có tag @orders
});

test.info().tags                   // ['@orders', '@smoke'] — trong lúc test chạy
```

```ts
npx playwright test --grep @smoke             // chỉ @smoke
npx playwright test --grep "@smoke|@orders"   // một trong hai
npx playwright test --grep-invert @slow       // mọi test TRỪ @slow
```

## Ví dụ

```ts
test.describe('orders', { tag: '@orders' }, () => {
  test('open an order', { tag: '@smoke' }, async ({ page }) => {
    console.log(test.info().tags);         // [ '@orders', '@smoke' ]
    await page.goto('/');
  });

  test('delete an order', async ({ page }) => {
    console.log(test.info().tags);         // [ '@orders' ]
  });
});

// Gắn mã truy vết cho reporter
test('order is confirmed', { tag: ['@case:1001', '@steps:2,3,5'] }, async ({ page }) => { ... });
```

Reporter đọc tag truy vết bằng JavaScript thuần — bạn có thể thử phần đó:

```ts try
const tags = ['@orders', '@case:1001', '@steps:2,3,5'];
const tag = (prefix: string) => tags.find((t) => t.startsWith(prefix))?.slice(prefix.length);
console.log(tag('@case:'));                                   // '1001'
console.log((tag('@steps:') ?? '').split(',').map(Number));   // [2, 3, 5]
console.log(tag('@missing:'));                                // undefined
```

## Lỗi hay gặp

- **Quên `@`**: `{ tag: 'smoke' }` → Playwright báo lỗi "Tag must start with @".
- **Đặt tag sai vị trí**: tuỳ chọn là tham số **thứ hai**, hàm là tham số thứ ba: `test(title, { tag }, fn)`. Viết `test(title, fn, { tag })` sẽ lỗi.
- **Có dấu cách trong tag**: `'@steps: 2, 3'` khó tách và khó lọc. Giữ tag liền, không khoảng trắng: `'@steps:2,3'`.
- **Nghĩ `--grep` chỉ đọc tag**: nó đọc cả tên test. `--grep smoke` cũng khớp test tên "smoke test of login". Luôn lọc bằng dạng có `@`.
