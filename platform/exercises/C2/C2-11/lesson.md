# C2-11 — Tổng hợp: mở hàng và mở action trên grid khó

Đây là **bài tổng hợp** của module C2. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**, để chắc test của bạn ổn định chứ không phải pass nhờ may mắn.

Grid của bài có đủ các bẫy:

- skeleton 0,7 giây, sau đó canvas **trống** 1,5 giây;
- details panel hiện `Loading…` khoảng 0,4 giây trước khi ra mã đơn;
- grid **tự làm mới mỗi giây** và làm đóng context menu đang mở.

## Helper được dùng: [C] `@utils/grid`

| Helper | Làm gì |
|---|---|
| `widget(page, title)` | Locator của widget có tiêu đề **đúng** bằng `title` |
| `openGridRow(page, scope, row)` | Chờ grid vẽ, double-click hàng `row`, chờ panel gọi tên một hàng (có retry) |
| `openRowContextActions(page, scope, row)` | Chuột phải hàng `row`, bấm "Show Actions", chờ menu mở (có retry) |
| `detailsPanelSubject(page)` | Locator tiêu đề của details panel |

[C] `attachStepShot(page, step, name)` lấy từ `@fixtures`.

> Helper `openGridRow` dừng khi panel gọi tên **một** hàng. Lúc đó có thể panel vẫn đang `Loading…` hoặc còn hiện hàng cũ. Vì vậy kiểm tra mã đơn phải dùng **web-first assertion**, vì nó tự chờ: `await expect(detailsPanelSubject(page)).toHaveText('SO-10004')`.

## Đề bài

Viết test gồm 2 `test.step`:

1. **`Step 1: open row 3`**: mở hàng 3, kiểm tra panel là `SO-10004`, rồi gọi `attachStepShot(page, 1, 'row 3 opened')`.
2. **`Step 2: open the actions of row 1`**: dùng `openRowContextActions` trên hàng 1, kiểm tra tiêu đề menu là `Actions for SO-10002`, rồi gọi `attachStepShot(page, 2, 'actions of row 1')`. Cuối cùng đóng menu bằng phím `Escape` và kiểm tra menu đã đóng.

## Kiểm tra ẩn

- Hàng 3 được mở; Show Actions được bấm trên hàng 1.
- Có screenshot cho cả step 1 và step 2.
- Pass 2 lần liên tiếp.
