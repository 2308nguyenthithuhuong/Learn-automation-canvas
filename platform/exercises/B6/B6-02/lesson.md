# B6-02 — `test.step`: chia test thành bước, bước trả về giá trị

Test case viết tay luôn có bước: "Step 1: mở trang", "Step 2: chọn đơn"… Khi test tự động fail, người đọc báo cáo muốn biết **bước nào** hỏng, không phải "dòng 37 hỏng".

## Khái niệm

- [B] `await test.step('Step 1 — ...', async () => { ... })` đặt một nhóm lệnh dưới một cái tên. Báo cáo hiển thị cây bước; bước fail được đánh dấu cùng lỗi của nó.
- [B] Step **trả về giá trị**: hàm bên trong `return` gì thì `await test.step(...)` trả về cái đó. Nhờ vậy bước sau dùng được kết quả của bước trước mà không cần biến `let` khai báo bên ngoài.
- Nhớ `await` trước `test.step`: thiếu nó, test chạy tiếp khi bước chưa xong (xem A4).

```ts
const total = await test.step('Step 1 — read the total', async () => {
  return await page.locator('#total').innerText();
});
await test.step('Step 2 — check the total', async () => {
  expect(total).toBe('42');
});
```

## Đề bài

Ở bài này bảng đơn của trang **Noisy page** bị **xáo thứ tự** mỗi lần tải trang: hàng đầu có thể là bất kỳ đơn nào.

1. Bước `Step 1 — read the first order`: đọc chữ trong ô đầu tiên của hàng đầu (`firstRow.locator('td').first()`), **trả về** mã đơn.
2. Bước `Step 2 — open the order`: bấm nút **Open** của hàng đó, kiểm tra tiêu đề details panel bằng đúng mã đơn bước 1 trả về.
3. Không viết cứng mã đơn nào.

Chạy xong, mở phần **Steps** trong kết quả để thấy hai bước có tên.

## Kiểm tra ẩn

- Luật: bước 1 là `const ... = await test.step('Step 1 ...')`; có bước `Step 2`; không có chuỗi `'SO-2000x'` viết cứng.
- App ghi nhận đơn ở **hàng đầu** đã được mở.
