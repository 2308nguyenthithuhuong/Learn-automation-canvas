# B6-04 — `test.use`, `test.setTimeout`, `test.skip`

Config (`playwright.config.ts`) đặt luật chung cho mọi test. Đôi khi **một file** hay **một test** cần luật khác. Ba lệnh dưới đây đổi luật ngay trong spec, không đụng tới config.

## Khái niệm

- [B] `test.use({ ... })` đặt ở đầu file (hoặc trong `describe`) đổi option `use` của config cho các test ở đó. Ví dụ `test.use({ trace: 'on' })`: giữ trace kể cả khi test pass (B1-04). Còn dùng được cho `viewport`, `storageState`, `locale`…
- [B] `test.setTimeout(ms)` gọi **trong thân test**: nới giới hạn thời gian của riêng test đó. Đừng nhầm với `{ timeout }` của một assertion: assertion được chờ 20 giây cũng vô ích nếu cả test chỉ được 8 giây.
- [B] `test.skip(condition, reason)` gọi trong thân test: nếu `condition` đúng, test dừng và được báo là **skipped** kèm lý do.
- [C] `ENVIRONMENT` (từ `@env`) cho biết đang chạy trên môi trường nào. Ở đây là `practice-test`.

```ts
test.use({ viewport: { width: 1600, height: 900 } });

test('a slow export', async ({ page }) => {
  test.setTimeout(120_000);
  // ...
});

test('only on dev', async ({ page }) => {
  test.skip(ENVIRONMENT !== 'practice-dev', 'the feature is only deployed on dev');
  // ...
});
```

## Đề bài

Ở bài này, mỗi test chỉ được **8 giây** (config), còn nút **Run report** mất khoảng **9 giây** mới xong.

1. Bật trace cho cả file bằng `test.use`.
2. Trong test `the daily report finishes`, nới giới hạn lên 30 giây bằng `test.setTimeout`.
3. Test `the dev-only order is listed` chỉ đúng trên `practice-dev`: bỏ qua nó bằng `test.skip(ENVIRONMENT !== 'practice-dev', '...')`.

Starter fail hai chỗ: test báo cáo hết giờ (đọc dòng `Test timeout of 8000ms exceeded`), và test dev-only không tìm thấy `SO-29999`.

## Kiểm tra ẩn

- Chỉ 1 test thật sự chạy; test dev-only được báo là skipped.
- Test đã pass vẫn có file trace.
- App ghi nhận báo cáo đã chạy xong.
