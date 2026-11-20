# B7-05 — `page.waitForFunction`: chờ app khởi động xong

SPA doanh nghiệp khởi động theo **nhiều pha**: callback đăng nhập → gắn giao diện → nạp cấu hình → gọi API. Một test đọc cấu hình ngay khi thấy giao diện sẽ đọc phải `undefined`.

## Khái niệm

- Nhiều app đặt cấu hình lên một biến toàn cục, ở đây là `window.APP_CONFIG`. Không có phần tử DOM nào cho biết "cấu hình đã sẵn sàng", nên `expect(locator)` không giúp được.
- [B] `page.waitForFunction(fn, arg, { timeout })` chạy `fn` **trong trang**, lặp lại cho tới khi nó trả về giá trị truthy. Đây là "web-first wait" cho những điều kiện chỉ trang mới biết.
- Ghép nhiều điều kiện bằng `&&`: ví dụ "có cấu hình **và** `app-root` đã có nội dung" (`childElementCount > 0`). Trong lúc auth-callback, `app-root` rỗng.
- [A] TypeScript không biết `window.APP_CONFIG`. Khai báo cho nó một lần trong file:

```ts
declare global {
  interface Window { APP_CONFIG?: AppConfig }
}
```

```ts
await page.waitForFunction(() => document.fonts.status === 'loaded', undefined, { timeout: 10_000 });
```

(Tham số thứ hai là `arg` truyền vào `fn`; không cần thì để `undefined`.)

## Đề bài

Ở bài này, app hiện Workspace rồi **1,5 giây sau** mới đặt `window.APP_CONFIG`.

1. Sau khi heading `Workspace` hiện ra, chờ bằng `page.waitForFunction` cho tới khi `window.APP_CONFIG` có mặt **và** `app-root` có phần tử con.
2. Phần đọc cấu hình và kiểm tra `user`, `apiBase` đã có sẵn.

Với starter, `config` là `undefined`: `Expected: "learner"  Received: undefined`.

## Kiểm tra ẩn

- Luật: có `page.waitForFunction(`, điều kiện có cả `APP_CONFIG` và `app-root`; không có `waitForTimeout`.
- App đã qua bước auth-callback.
