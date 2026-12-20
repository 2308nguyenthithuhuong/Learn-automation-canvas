# B2-09 — `count()`, `first()` và `nth()`

Đôi khi ta **thật sự** cần làm việc theo vị trí hoặc số lượng: đếm số hàng, lấy hàng đầu tiên sau khi sắp xếp… Playwright có sẵn các hàm cho việc đó — và chúng cũng là cái bẫy phổ biến nhất.

## Khái niệm

- [B] `await locator.count()` trả về **số** phần tử đang khớp, ngay lúc gọi (không chờ). Muốn chờ tới khi đủ số lượng thì dùng `expect(locator).toHaveCount(n)`.
- [B] `locator.first()`, `locator.last()`: phần tử đầu / cuối trong thứ tự DOM.
- [B] `locator.nth(i)`: phần tử thứ `i`, **đếm từ 0** (`nth(0)` là phần tử đầu).

```ts
const rows = page.locator('app-widget-container'); // one per widget
const total = await rows.count();
console.log(`widgets: ${total}`);
await expect(rows.first()).toContainText('Sales Orders');
await expect(rows.nth(total - 1)).toBeVisible();     // the last one, same as rows.last()
```

### Khi nào vị trí là nguy hiểm?

`nth(1)` nghĩa là "cái thứ hai **lúc này**", không phải "widget Archive". Nếu thứ tự đổi (người dùng sắp xếp lại, layout mới, dữ liệu khác), locator lặng lẽ trỏ sang phần tử khác. Chỉ dùng vị trí khi:

- thứ tự **chính là** điều cần kiểm tra, hoặc
- mọi phần tử khớp đều **tương đương** (chọn cái nào cũng được).

Ở B2-11 bạn sẽ thấy code dựa vào vị trí gãy thế nào khi dashboard xáo trộn thứ tự widget.

## Đề bài

1. `widgets` là mọi `app-widget-container`. Chờ cho đủ 3 widget (`toHaveCount(3)`), rồi đếm bằng `count()` và in `widgets: <số>`.
2. Kiểm tra tiêu đề (`.widget-header__title`) của widget **đầu tiên** (`first()`) là `Sales Orders`, rồi bấm funnel của nó.
3. Kiểm tra tiêu đề của widget **cuối** — lấy bằng `nth(count - 1)` — là `Purchase Orders`, rồi bấm funnel của nó.

Sau khi chạy xong, trả lời quiz.

## Kiểm tra ẩn

- Luật: có `.count()`, `.first()`, `.nth(`.
- Console in `widgets: 3`.
- Funnel của widget đầu và widget cuối được mở; widget ở giữa không bị bấm.
