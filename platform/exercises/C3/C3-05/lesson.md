# C3-05 — Debug: panel không bao giờ tự cập nhật

Trong nhiều ứng dụng doanh nghiệp, details panel chỉ tải dữ liệu của hàng **một lần**, đúng lúc bạn mở hàng. Sau đó backend có thay đổi gì đi nữa, panel vẫn hiện **ảnh chụp cũ** cho tới khi bạn mở lại hàng. Mini Ops cũng vậy.

## Vì sao `expect.poll` không cứu được

```ts
await expect.poll(() => rowDetailValue(page, 'Is Prioritized'), { timeout: 15_000 }).toBe('Yes');
```

`expect.poll` gọi lại hàm nhiều lần, nhưng mỗi lần chỉ **đọc lại cùng một DOM**. DOM đó không bao giờ đổi, nên 15 giây sau nó vẫn là `No`. Retry chỉ có ích khi mỗi vòng retry **làm lại được bước khiến dữ liệu mới xuất hiện**.

Ở đây bước đó là **mở lại hàng**: panel gọi lại API và nhận giá trị mới. Phải đặt cả **mở** và **đọc** vào cùng một khối retry. [B] `expect(async () => { … }).toPass()` (B5) làm được việc này: mỗi vòng chạy lại cả khối.

```ts
await expect(async () => {
  await openFirstRow(page, grid);                          // panel tải lại từ backend
  expect(await rowDetailValue(page, 'Is Prioritized')).toBe('Yes');
}).toPass({ timeout: 20_000, intervals: [1_000] });
```

## Đề bài

Spec mở SO-10001, rồi đóng vai một đồng nghiệp gọi thẳng API để **ưu tiên** đơn này ([C] `apiSend`). Backend xử lý mất khoảng 3 giây. Spec mong panel hiện `Is Prioritized = Yes`, nhưng fail sau 15 giây.

1. Chạy, đọc log: giá trị nhận được là gì, và nó có đổi qua các lần poll không?
2. Sửa phần chờ để mỗi vòng retry **mở lại** hàng rồi mới đọc.

## Kiểm tra ẩn

- Backend đã ưu tiên SO-10001 đúng một lần (đừng gọi API thêm lần nữa).
- SO-10001 được mở lại ít nhất 2 lần. Không dùng `panelWhen` (bài sau) và không dùng `waitForTimeout`.
