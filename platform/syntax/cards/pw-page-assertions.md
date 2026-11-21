---
id: pw-page-assertions
title: toHaveTitle() / toHaveURL() — kiểm tra cả trang
cat: B
summary: Web-first assertion trên page: chờ tới khi tiêu đề tab hoặc địa chỉ (URL) của trang khớp giá trị mong đợi.
related: pw-page-goto, pw-wait-for-url, pw-to-be-visible, pw-web-first-assertions, pw-timeouts, pw-to-pass, regexp
---

## Là gì

Một số assertion không hỏi về một phần tử mà về **cả trang**, nên bạn đưa `page` vào `expect`:

- **`toHaveTitle(x)`**: tiêu đề trang (chữ trên tab trình duyệt, thẻ `<title>`).
- **`toHaveURL(x)`**: địa chỉ hiện tại trên thanh địa chỉ. Dùng để kiểm tra "bấm Open order thì đã sang trang đơn hàng", "chưa đăng nhập thì bị đẩy về /login".

Cả hai đều [web-first](#/syntax/pw-web-first-assertions): chờ tới khi đúng hoặc hết `expect.timeout`.

## Cú pháp

```ts
await expect(page).toHaveTitle('Mini Ops');
await expect(page).toHaveTitle(/Ops/);
await expect(page).toHaveURL('http://localhost:4401/orders');   // the WHOLE URL
await expect(page).toHaveURL(/\/orders/);                       // a part of it
await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });
```

## Ví dụ

```ts
await page.goto('/');
await expect(page).toHaveTitle(/Mini Ops/);
await expect(page).toHaveURL(/\/$/);
await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
```

`toHaveURL` với timeout ngắn bên trong `toPass`: thử lại "bấm + URL đổi" khi link đôi khi nuốt cú bấm

```ts
const link = page.getByRole('link', { name: 'Open order SO-10042' });
await expect(async () => {
  await link.click();
  await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });
}).toPass({ timeout: 20_000 });
```

## Đọc log khi toHaveURL fail

```
Error: Timed out 5000ms waiting for expect(page).toHaveURL(expected)
Expected pattern: /view=order/
Received string:  "http://localhost:4401/?view=list"
Call log:
  - waiting for navigation until "load"
  -   navigated to "http://localhost:4401/?view=list"
```

- **Expected pattern**: cái bạn mong đợi.
- **Received string**: URL thật lúc hết giờ. Đọc kỹ dòng này: trang có chuyển không, chuyển đi đâu (ví dụ bị đẩy về `/login` là dấu hiệu chưa đăng nhập).
- **Timed out 5000ms**: đã chờ đủ, không phải lỗi "chưa chờ".

Thử regex URL (JavaScript thuần):

```ts try
const url = 'http://localhost:4401/?view=order&id=SO-10042';
console.log(/view=order/.test(url));       // true
console.log(url === '/?view=order');       // false → a string must be the whole URL
console.log(new URL(url).searchParams.get('id'));  // SO-10042
```

## Lỗi hay gặp

- **Truyền chuỗi một phần**: `toHaveURL('/orders')` so với URL **đầy đủ**, nên fail. Dùng regex `/\/orders/` (hoặc chuỗi đầy đủ).
- **Quên escape ký tự đặc biệt trong regex**: `?` và `.` có nghĩa riêng. `/\?view=order/` mới khớp đúng dấu `?`.
- **Đọc `page.url()` rồi `expect(...).toBe(...)`**: không chờ, đọc trúng URL cũ. Dùng `await expect(page).toHaveURL(...)`.
