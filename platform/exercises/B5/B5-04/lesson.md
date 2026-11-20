# B5-04 — `toPass`: thử lại cả một khối cho tới khi đúng

Ở B5-03 ta bấm lại **một lần** bằng `try/catch`. Nếu app nuốt **hai** cú click thì sao? Ba cú? Viết thêm `try` lồng nhau không phải cách hay.

## `expect(async () => { … }).toPass()`

[B] `toPass` chạy **cả một khối code**. Khối ném lỗi thì chờ một chút rồi **chạy lại từ đầu**, cho tới khi khối chạy trót lọt hoặc hết `timeout`.

```ts
await expect(async () => {
  await link.click();
  await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });   // timeout ngắn cho mỗi lần thử
}).toPass({ timeout: 20_000 });                                     // giới hạn cho toàn bộ việc thử lại
```

Trong các bộ test doanh nghiệp thật, đúng mẫu này được gói thành helper kiểu `clickUntilNavigated(link, urlPattern)`. Mọi spec bấm vào menu "khó tính" đều dùng helper đó.

Hai timeout có hai vai trò khác nhau:

| Timeout | Vai trò |
|---|---|
| bên trong (`toHaveURL`, 3 s) | mỗi lần thử chờ bao lâu rồi coi là "click này bị nuốt" |
| bên ngoài (`toPass`, 20 s) | tổng thời gian cho mọi lần thử. Mặc định của `toPass` là **0**, tức thử lại mãi tới khi test hết giờ, nên luôn đặt nó |

> Chỉ đặt vào `toPass` những gì **an toàn khi lặp lại**. Bấm một link điều hướng thì lặp lại được. Bấm "Submit đơn hàng" thì không: lặp lại có thể tạo ra hai đơn.

## Đề bài

Lần này link **Open order SO-10042** nuốt **hai** cú click đầu.

1. Chạy starter (bấm một lần): fail giống B5-03.
2. Gói "bấm + chờ URL (timeout 3 s)" vào `toPass({ timeout: 20_000 })`.
3. Khẳng định `#order-key` là `SO-10042`.

## Kiểm tra ẩn

- Luật: có `.toPass(`; `toHaveURL` bên trong có `timeout`; không dùng `waitForTimeout`, `dblclick`, `page.goto` thẳng tới trang đơn.
- Hai cú click đầu bị nuốt, test vẫn bấm lại; trang đơn hàng được mở **đúng một lần**.
