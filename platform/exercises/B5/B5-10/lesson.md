# B5-10 — Tổng hợp: điều hướng khó, dữ liệu chậm, kiểm tra phủ định

Đây là **bài tổng hợp** của module B5. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Một test ổn định phải pass **dù app nhanh hay chậm**. Vì vậy bài này chạy **cùng một test** trên **3 kịch bản độ trễ**: đơn được xác nhận sau 3, 6 và 9 giây. Test có sleep cố định sẽ pass ở kịch bản này và fail ở kịch bản kia. Test chờ đúng điều kiện thì pass cả ba.

## Tạo nhiều test bằng vòng lặp

[A] Một `for … of` bên ngoài `test(...)` sinh ra **một test cho mỗi giá trị**, mỗi test có tên riêng:

```ts
for (const stageDelayMs of [3_000, 6_000, 9_000]) {
  test(`the order is confirmed after ${stageDelayMs} ms`, async ({ page }) => {
    await page.goto(`/?stageDelayMs=${stageDelayMs}`);   // URL query chọn kịch bản
    // …
  });
}
```

## Các bẫy của trang

- Link **Open order SO-10042** nuốt cú click đầu (B5-03, B5-04).
- Trang đơn hiện **skeleton** khoảng 1,5 giây, các ô còn trống (B5-02).
- **Active Stage** đổi từ `Pending Confirmation` sang `Order Confirmed` sau `stageDelayMs`, tính từ lúc mở trang đơn (B5-05).
- **ETA** (`#eta`) **nhấp nháy**: gần mỗi giây, ô bị vẽ lại, hiện `Recalculating…` một chút rồi mới hiện lại `2026-12-06`. Đọc một lần có thể trúng lúc nó đang `Recalculating…`. Web-first assertion thì thử lại qua những lúc đó.
- **Order Status** (`#order-status`) phải **giữ** `Open` (B5-09). Đừng đặt ETA vào `holdsFor`: nó nhấp nháy là chuyện bình thường.

## Đề bài

Viết 3 test bằng vòng lặp trên `[3_000, 6_000, 9_000]`. Mỗi test:

1. Mở trang với kịch bản của test đó: `` page.goto(`/?stageDelayMs=${stageDelayMs}`) ``.
2. Mở đơn bằng link, với `toPass` (bấm + `toHaveURL(/view=order/, { timeout: 3_000 })`, `toPass({ timeout: 20_000 })`).
3. Chờ `.skeleton` bị gỡ (`waitFor({ state: 'detached' })`), rồi khẳng định `#order-key` là `SO-10042`.
4. Chờ Active Stage thành `Order Confirmed`. Timeout phải đủ cho kịch bản 9 giây.
5. Khẳng định ETA là `2026-12-06` bằng web-first assertion.
6. `holdsFor` 3 giây: Order Status vẫn là `Open`.

## Kiểm tra ẩn

- Luật: có `toPass`, `waitFor({ state: 'detached' })`, helper `holdsFor`, và `?stageDelayMs=${…}`; **không có** `waitForTimeout`; không `page.goto` thẳng tới trang đơn.
- Đúng 3 test chạy. Ở cả 3 kịch bản: cú click đầu bị nuốt, trang đơn mở đúng một lần, Active Stage đổi trong lúc test chạy.
- Pass 2 lần liên tiếp.
