# B1-03 — Kiểm tra title và URL sau khi app khởi động

## Cái bẫy: app chưa sẵn sàng ngay khi trang tải xong

`page.goto('/')` chờ trình duyệt tải xong trang. Nhưng nhiều app hiện đại (single-page app) còn tự "khởi động" thêm sau đó. App Mini Ops cũng vậy:

| Thời điểm | Title của tab | URL |
|---|---|---|
| ngay sau `goto` | `Loading…` | `/` |
| sau khoảng 1–2 giây | `Mini Ops — Home` | `/home` |

Vì vậy cách viết này **fail**, dù trông có vẻ đúng:

```ts
await page.goto('/');
expect(await page.title()).toBe('Mini Ops — Home');   // ✘ đọc đúng lúc title còn là 'Loading…'
```

`page.title()` chỉ chụp giá trị **một lần**, ngay lúc đó.

## Web-first assertion: tự chờ và thử lại

[B] `await expect(page).toHaveTitle(...)` và [B] `await expect(page).toHaveURL(...)` là **web-first assertion**: chúng hỏi đi hỏi lại trang cho tới khi điều kiện đúng, hoặc hết thời gian chờ (5 giây ở project này) thì mới báo fail.

```ts
await expect(page).toHaveTitle('Mini Ops — Home');   // chuỗi: phải khớp nguyên văn
await expect(page).toHaveTitle(/Home$/);             // regex: chỉ cần khớp mẫu
await expect(page).toHaveURL(/\/home$/);             // URL kết thúc bằng /home
```

Với URL, dùng **regex** (biểu thức chính quy, viết giữa hai dấu `/`) là tiện nhất, vì URL đầy đủ có cả `baseURL` ở đầu. `\/` là dấu `/` được "thoát" để không bị hiểu là dấu kết thúc regex; `$` nghĩa là "kết thúc tại đây".

Để ý hai điều:
- Lần này `expect` nhận `page`, không phải một locator.
- Chữ `await` đứng **trước** `expect`.

## Đề bài

Sửa test trong `exercise.spec.ts` để nó pass ổn định:

1. Kiểm tra title là `Mini Ops — Home` (dấu gạch dài `—`; có thể dùng regex nếu không gõ được).
2. Kiểm tra URL kết thúc bằng `/home`.

Bài này app khởi động chậm hơn bình thường (1,5 giây) để cái bẫy lộ rõ.

## Kiểm tra ẩn

- Test chạy và pass.
- Dùng `await expect(page).toHaveTitle(...)` và `await expect(page).toHaveURL(...)`.
- Không dùng `page.title()` / `page.url()` để so sánh, không dùng `waitForTimeout`.
