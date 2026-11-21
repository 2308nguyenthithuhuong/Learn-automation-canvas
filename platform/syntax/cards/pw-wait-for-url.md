---
id: pw-wait-for-url
title: page.waitForURL(...) — chờ tới khi trang ở đúng địa chỉ
cat: B
summary: Chờ cho đến khi URL của tab khớp với một chuỗi, mẫu glob, regex hoặc hàm điều kiện; dùng sau các bước làm trang chuyển hướng.
related: pw-page-goto, pw-page-assertions, pw-timeouts, regexp, arrow-function
---

## Là gì

Nhiều thao tác làm trang **tự chuyển sang địa chỉ khác**: bấm "Login" → về trang chủ; bấm "Sign in again" → qua trang `auth-callback` → rồi quay lại. **`page.waitForURL(...)`** dừng test cho tới khi URL hiện tại khớp với điều bạn mô tả, rồi mới cho chạy tiếp.

Bạn có thể mô tả URL mong muốn theo 4 cách: một chuỗi chính xác, một **glob** (mẫu có dấu `*`), một **regex** (biểu thức chính quy, `/.../`), hoặc một **predicate** (hàm nhận URL và trả `true`/`false`).

## Cú pháp

```ts
await page.waitForURL('http://localhost:4401/orders');   // chuỗi: phải khớp toàn bộ
await page.waitForURL('**/orders');                      // glob: ** = bất kỳ đoạn nào
await page.waitForURL(/\/orders(\?|$)/);                 // regex: khớp một phần
await page.waitForURL((url) => !url.pathname.includes('auth-callback'));  // predicate, url là đối tượng URL
await page.waitForURL(target, { timeout: 20_000, waitUntil: 'load' });
```

Thời gian chờ mặc định là `navigationTimeout` của config.

## Ví dụ

Chờ **rời khỏi** một trang trung gian — chỉ predicate mới diễn đạt được "không phải X":

```ts
await page.getByRole('button', { name: 'Sign in again' }).click();
await expect(page).toHaveURL(/auth-callback/);                       // đã tới trang trung gian
await page.waitForURL((url) => !url.pathname.includes('auth-callback'));  // đã đi khỏi nó
await expect(page.locator('#signed-in')).toHaveText('Signed in as learner');
```

Thử logic của predicate trên đối tượng `URL` thật (phần JavaScript thuần):

```ts try
const leftCallback = (url: URL) => !url.pathname.includes('auth-callback');

console.log(leftCallback(new URL('http://localhost:4401/auth-callback?code=1')));  // false → vẫn chờ
console.log(leftCallback(new URL('http://localhost:4401/workspace')));             // true  → xong

const onOrders = /\/orders(\?|$)/;
console.log(onOrders.test('/orders?stage=Open'), onOrders.test('/orders-archive'));  // true false
```

## So sánh với toHaveURL

| | `page.waitForURL(x)` | `await expect(page).toHaveURL(x)` |
|---|---|---|
| Mục đích | chờ để **đi tiếp** | **kiểm tra** (assertion) |
| Nhận predicate (hàm) | có | không (chuỗi hoặc regex) |
| Thời gian chờ mặc định | `navigationTimeout` | `expect.timeout` |
| Báo lỗi | "Timeout waiting for navigation" | in URL mong đợi và URL thật |

Khi bạn muốn **khẳng định** URL, dùng [toHaveURL](#/syntax/pw-page-assertions). Khi cần điều kiện phức tạp hoặc chờ rời một trang, dùng `waitForURL`.

## Lỗi hay gặp

- **Truyền chuỗi thiếu phần đầu**: `waitForURL('/orders')` không khớp `http://localhost:4401/orders` (chuỗi phải khớp **toàn bộ**). Dùng glob `'**/orders'` hoặc regex `/\/orders/`.
- **Gọi sau khi trang đã chuyển xong rồi lại chuyển tiếp**: nếu URL đã khớp ngay lúc gọi, lệnh trả về luôn — đó không phải lỗi, nhưng nhớ rằng nó không "chờ lần chuyển hướng tiếp theo".
- **Regex quá rộng**: `/orders/` cũng khớp `/orders-archive`. Neo regex: `/\/orders(\?|$)/`.
- **Predicate nhận chuỗi**: tham số `url` là đối tượng `URL`, không phải string. Dùng `url.pathname`, `url.searchParams.get('x')`, hoặc `url.href` nếu cần cả chuỗi.
