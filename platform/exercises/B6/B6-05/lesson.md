# B6-05 — `test.info()`: `outputPath` và `attach`

Một test chạy tự động không có ai ngồi xem. Bằng chứng duy nhất là **báo cáo**. Trong các bộ test doanh nghiệp thật, mỗi bước quan trọng của test case thường kèm một ảnh chụp màn hình có tên theo bước, để người duyệt kết quả thấy app trông thế nào ở bước đó.

## Khái niệm

- [B] `test.info()` trả về thông tin của test đang chạy (cùng object `testInfo` mà hook nhận được ở B6-03).
- [B] `test.info().outputPath('a.png')` trả về một đường dẫn **trong thư mục riêng của test này**. Hai test, hay hai lần chạy, không bao giờ ghi đè file của nhau.
- [B] `test.info().attach(name, { path, contentType })` gắn file vào báo cáo dưới tên `name`. Tên chính là thứ người đọc báo cáo nhìn thấy, nên đặt tên theo bước của test case.
- [B] `page.screenshot({ path })` chụp phần đang hiển thị của trang và ghi ra file.

```ts
const file = test.info().outputPath('step-1.png');
await page.screenshot({ path: file });
await test.info().attach('step-1 — dashboard loaded', { path: file, contentType: 'image/png' });
```

Sau này, kit có sẵn hàm `attachStepShot(page, step, name)` [C] làm đúng ba dòng này. Bài này tự viết tay để hiểu nó làm gì.

## Đề bài

1. Mở đơn **SO-20002** trên **Noisy page** (đã có sẵn trong starter).
2. Chụp màn hình vào một file trong `outputPath`.
3. Đính kèm ảnh với tên đúng **`step-3 — panel opened`** (dấu gạch dài `—`, có dấu cách hai bên).

Chạy xong, ảnh hiện trong phần đính kèm của kết quả.

## Kiểm tra ẩn

- App ghi nhận SO-20002 đã được mở.
- Báo cáo có một ảnh đính kèm tên đúng `step-3 — panel opened`.
