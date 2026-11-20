# C3-11 — Đọc tới khi hai lần đếm bằng nhau

Ở C3-10, test dùng `expect.poll(...).toBe(8)`. Cách đó chỉ dùng được khi bạn **đã biết** đáp số. Trong spec thật, thường bạn cần **đo** số hàng rồi dùng nó: so với số user tạo ra, ghi vào báo cáo… Lúc đó câu hỏi là: **đọc vào lúc nào** thì con số đáng tin?

Framework có sẵn [C] `canvasRowCount(scope)` (bản đầy đủ của hàm bạn viết ở C3-10). Nhưng nó chỉ chụp **một** khoảnh khắc. Bảng ở bài này hiện canvas rồi **2,5 giây sau** mới vẽ hàng, nên đọc ngay thì được `0`.

## Mẫu "đọc tới khi hai lần bằng nhau"

1. Đọc một lần.
2. Nghỉ một khoảng ngắn (vài trăm ms), rồi đọc lại.
3. Hai lần bằng nhau thì con số đã **ổn định**: trả về.
4. Khác nhau thì lặp lại. Có **hạn chót** (deadline): quá giờ thì throw, kèm các số đã đọc được.

## Cái bẫy: 0 = 0 cũng là "ổn định"

Trong lúc canvas còn trống, hai lần đọc liên tiếp đều ra `0`, tức là "bằng nhau". Hàm làm đúng bốn bước trên vẫn trả về `0` sai. Phải thêm điều kiện **khác 0**. (Một bảng thật sự rỗng thường có tín hiệu DOM riêng, ví dụ "No results were found". Khi đó hãy kiểm tra tín hiệu ấy thay vì tin con số 0.)

```ts
const deadline = Date.now() + timeout;
let previous = await canvasRowCount(scope);
while (Date.now() < deadline) {
  await scope.page().waitForTimeout(quietMs);           // khoảng nghỉ ngắn, KHÔNG phải "ngủ cho chắc"
  const current = await canvasRowCount(scope);
  if (current === previous && current > 0) return current;
  previous = current;
}
throw new Error(`…`);
```

`waitForTimeout` ở đây là **khoảng nghỉ giữa hai lần đo** của một vòng chờ có điều kiện. Nó khác với việc ngủ 3 giây rồi hy vọng (bị cấm).

## Đề bài

1. Viết `settledRowCount(scope, { quietMs = 500, timeout = 15_000 } = {})` theo mẫu trên, có điều kiện khác 0. Khi hết giờ, throw với thông điệp liệt kê các số đã đọc.
2. Hai test có sẵn: bảng thường (8 hàng) và bảng rộng có thanh cuộn (7 hàng).

## Kiểm tra ẩn

- Cả 2 test chạy và pass.
- Mỗi lần đọc dùng `canvasRowCount`; không ngủ một lần ≥ 1 giây.
