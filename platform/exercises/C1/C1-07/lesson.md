# C1-07 — `restoreQuietly`: dọn dẹp lỗi không được che lỗi chính

Nhiều spec phải **thay đổi trạng thái dùng chung** (bộ lọc của widget, cột, role…) rồi **trả lại** ở cuối, trong `finally` (A4), để test sau và đồng nghiệp không bị ảnh hưởng.

Nhưng bước dọn dẹp cũng có thể lỗi. Thường lỗi xảy ra **vì** bước chính đã hỏng: một dialog còn mở che mất nút, trang đã chuyển đi chỗ khác… Khi đó có một quy tắc của JavaScript cần nhớ:

```ts
try {
  throw new Error('A: the real problem');
} finally {
  throw new Error('B: cleanup failed');     // B THAY THẾ A, lỗi A biến mất khỏi báo cáo
}
```

Báo cáo chỉ còn "cleanup failed", và bạn mất thời gian điều tra sai chỗ.

## [C] `restoreQuietly(restore, what)`

Trong `@fixtures`:

```ts
export async function restoreQuietly(restore: () => Promise<void>, what: string): Promise<void> {
  try {
    await restore();
  } catch (error) {
    console.warn(`[cleanup] ${what} was not restored — put it back by hand: ${String(error)}`);
  }
}
```

- Lỗi cleanup **không** làm mất lỗi chính. Nếu bước chính pass thì lỗi cleanup cũng không làm test fail.
- Lỗi cleanup vẫn để lại **cảnh báo** trong log, ghi rõ *cái gì* chưa được trả lại (`what`), để người chạy test trả lại bằng tay. Một `catch {}` rỗng thì giấu luôn lỗi, và cách đó bị cấm.

```ts
try {
  // bước chính
} finally {
  await restoreQuietly(async () => { await closeSettingsPanel(page); }, 'the user settings panel');
}
```

## Đề bài

Hai hàm `checkTimeZone` và `checkSelectedRole` là "thân" của hai spec. Cả hai mở settings panel, kiểm tra một dòng, rồi trong `finally` gọi `resetPreferences(page)`. Hàm này bấm một nút mà phiên bản app hiện tại **không còn có**, nên nó luôn lỗi.

- `checkTimeZone` fail thật (múi giờ là `UTC`, không phải `CET`). Test 1 kiểm tra rằng lỗi được báo ra **là lỗi múi giờ**.
- `checkSelectedRole` pass. Test 2 kiểm tra rằng nó **không throw** chỉ vì cleanup.

Sửa hai khối `finally` bằng `restoreQuietly`. Không sửa `resetPreferences` và không sửa hai test.

## Kiểm tra ẩn

- Có `restoreQuietly`, cleanup vẫn trong `finally`, không có `catch {}` rỗng.
- Cả 2 test đều chạy và pass.
