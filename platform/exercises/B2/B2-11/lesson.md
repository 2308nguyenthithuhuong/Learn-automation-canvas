# B2-11 — Tổng hợp: tự viết hàm `widget(page, title)`

Bài cuối module B2 (**mastery gate** — phải pass **2 lần liên tiếp**). Ở bài này dashboard **xáo trộn thứ tự widget mỗi lần tải trang**, nên mọi code dựa vào vị trí sẽ sớm muộn gì cũng fail.

## Ôn lại

- [B] `filter({ has })` chọn container **có** phần tử con khớp điều kiện (B2-07).
- [A] Regex có neo `^…$` để "Sales Orders" không khớp "Sales Orders Archive" (B2-06).
- [B] Scope: `container.locator(...)` chỉ tìm bên trong container (B2-08).
- [A] Một hàm có thể **trả về Locator**. Locator chỉ là "cách tìm", nên tạo nó không tốn gì và không cần `await`.

Khi tiêu đề là **dữ liệu** (tham số của hàm), ta tạo regex từ chuỗi bằng `new RegExp(...)`. Nếu tiêu đề có ký tự đặc biệt của regex (`.`, `(`, `+`…) phải "escape" (thêm `\` trước chúng) để regex hiểu đó là chữ thường:

```ts
function escapeForRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
const pattern = new RegExp(`^\\s*${escapeForRegex(title)}\\s*$`);
```

(Trong template string, `\\s` viết ra regex `\s`.)

## Đề bài

1. Viết hàm `widgetByTitle(page: Page, title: string): Locator` trả về **đúng một** `app-widget-container` có `.widget-header__title` khớp **đúng** `title`.
2. Dùng hàm đó cho cả ba widget trong bảng `EXPECTED`:
   - tiêu đề của widget hiển thị đúng `title`;
   - dòng `.pagination__info` bên trong có chữ `pagination`;
   - bấm funnel bên trong widget đó.

Hàm có sẵn trong starter đang chọn widget **theo vị trí** — chạy thử để thấy nó fail khi thứ tự đổi.

## Kiểm tra ẩn

- Luật: có `function widgetByTitle(` và `.filter(`; không dùng `.first()/.last()/.nth()`, không import `@utils/grid`, không dùng `exact`.
- Thứ tự widget bị xáo trộn; app ghi nhận funnel của **cả ba** widget, mỗi cái đúng một lần.
- Phải pass 2 lần liên tiếp.
