# C2-05 — Debug: canvas hiện ra trước khi vẽ xong

Đây là **bài debug**. Nhấn **▶ Chạy**, đọc kết quả, rồi sửa.

## Tình huống

Grid thật tải theo 3 giai đoạn:

1. **Skeleton**: các sọc xám giữ chỗ (`.data-table__skeleton`).
2. **Canvas đã có trên trang nhưng còn trống.** Với Playwright, canvas lúc này đã `visible`.
3. **Canvas đã vẽ các hàng.** Không có tín hiệu DOM nào báo "đã vẽ xong".

Code cho sẵn chờ canvas `toBeVisible()` rồi double-click ngay, tức là bấm ở giai đoạn 2. App coi đó là click vào chỗ trống (`Please select a row`) và **không tự chọn lại**. Assertion sau đó chờ mãi mà panel không đổi.

## Cách sửa: [B] `toPass`

Đặt **cả cú click lẫn kiểm tra** vào một khối retry. Nếu kiểm tra fail, khối chạy lại từ đầu, tức là click lại:

```ts
await expect(async () => {
  await page.mouse.dblclick(x, y);
  await expect(subject).toHaveText('SO-10003', { timeout: 1_000 });   // short inner wait
}).toPass({ timeout: 15_000 });
```

- Thời gian chờ **bên trong** phải ngắn (1 giây), để mỗi lần thử fail nhanh và còn thời gian cho lần sau.
- Thời gian **tổng** (`toPass({ timeout })`) phải đủ dài cho trường hợp vẽ chậm nhất.
- Đây đúng là cách các helper mở hàng trong framework thật làm.

## Đề bài

Sửa code để mở **hàng 2** (`SO-10003`) một cách ổn định. Không dùng `waitForTimeout`.

## Kiểm tra ẩn

- Hàng 2 đã được mở.
