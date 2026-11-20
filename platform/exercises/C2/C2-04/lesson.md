# C2-04 — Xác minh cú click qua DOM

Click lên canvas thì không có phần tử nào "được click" để kiểm tra. Bằng chứng duy nhất là **tác dụng phụ trên DOM**: details panel đổi tiêu đề sang mã của hàng vừa mở.

Panel trong bài này tải chậm: tiêu đề hiện `Loading…` khoảng 1,5 giây rồi mới ra mã đơn. Đọc ngay sau cú click sẽ đọc phải `Loading…`.

## [B] `expect.poll(fn)`: đọc lại cho tới khi đạt

```ts
await expect
  .poll(async () => ((await subject.textContent()) ?? '').trim(), {
    message: 'the details panel never named a row',
    timeout: 5_000,
  })
  .toMatch(/^(?!please select|loading)./i);
```

- `fn` được gọi lại nhiều lần cho tới khi kết quả khớp, hoặc hết `timeout`.
- [A] Regex `^(?!please select|loading).` nghĩa là "bắt đầu bằng một ký tự, và **không** bắt đầu bằng *please select* hay *loading*". Nhờ vậy ta xác nhận panel đã gọi tên **một hàng nào đó**, mà không cần biết trước là hàng nào.
- Sau khi poll đạt, đọc `textContent()` một lần nữa để lấy giá trị thật.

## Đề bài

1. Double-click **hàng 1** bằng toạ độ.
2. Dùng `expect.poll` chờ panel gọi tên một hàng.
3. Đọc mã đơn từ panel và in ra log.
4. Kiểm tra mã đơn có dạng `SO-` + 5 chữ số.

```ts
console.log(`opened ${order}`);
expect(order).toMatch(/^SO-\d{5}$/);
```

Không được viết cứng `SO-10002` trong code.

## Kiểm tra ẩn

- Hàng 1 đã được mở.
- Log in đúng `opened SO-10002`.
