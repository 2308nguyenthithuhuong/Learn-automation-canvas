---
id: pw-screenshot-trace
title: Screenshot và trace — bằng chứng khi test chạy và khi test fail
cat: B
summary: Playwright có thể chụp ảnh (page.screenshot hoặc tự động khi fail) và ghi trace (bản ghi từng bước, mở bằng show-trace) để bạn xem lại chuyện gì đã xảy ra.
related: pw-config, pw-test-use, pw-test-info, pw-reading-errors, pw-cli
---

## Là gì

Test chạy ẩn và nhanh: khi nó fail, bạn không được nhìn thấy trình duyệt. Hai công cụ giúp bạn "xem lại":

- **Screenshot** (ảnh chụp màn hình): một tấm ảnh trang lúc đó. Bạn có thể tự chụp bằng `page.screenshot({ path })`, hoặc để config chụp tự động lúc test kết thúc (`screenshot: 'only-on-failure'`).
- **Trace** (bản ghi vết): một file `.zip` ghi **mọi bước**: từng lệnh, ảnh DOM trước/sau mỗi lệnh, log console, các request mạng, thời gian. Mở bằng `npx playwright show-trace <file>` hoặc trong báo cáo. Đây là công cụ debug mạnh nhất.

## Cú pháp

```ts
// Config (hoặc test.use) — tự động
use: {
  screenshot: 'only-on-failure',     // 'on' | 'off' | 'only-on-failure'
  trace: 'retain-on-failure',        // 'on' | 'off' | 'retain-on-failure' | 'on-first-retry'
  video: 'retain-on-failure',        // tuỳ chọn: quay video
}

// Tự chụp trong test
await page.screenshot({ path: test.info().outputPath('orders.png') });
await page.screenshot({ path: file, fullPage: true });       // cả trang dài
await page.locator('#order-panel').screenshot({ path: file }); // chỉ một phần tử

// Mở trace
npx playwright show-trace test-results/<thư mục test>/trace.zip
```

| Giá trị `trace` | Ý nghĩa |
|---|---|
| `'off'` | không ghi |
| `'on'` | ghi và giữ cho mọi test (chậm, nặng) |
| `'retain-on-failure'` | ghi mọi test, **chỉ giữ** khi fail — lựa chọn mặc định tốt |
| `'on-first-retry'` | chỉ ghi khi test được chạy lại lần đầu (cần `retries > 0`) |

## Ví dụ

```ts
test.use({ trace: 'on' });    // file này: giữ trace kể cả khi pass

test('evidence of the orders table', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load orders' }).click();
  const file = test.info().outputPath('orders.png');
  await page.screenshot({ path: file });
  await test.info().attach('orders table', { path: file, contentType: 'image/png' });
});
```

## Đọc trace như thế nào

1. Cột trái: danh sách lệnh (`page.goto`, `locator.click`…). Lệnh fail có màu đỏ.
2. Bấm vào lệnh: khung giữa hiện ảnh DOM **Before / Action / After**. Ở **Action**, chấm đỏ cho biết Playwright định bấm vào đâu.
3. Tab dưới: **Call** (tham số, thời gian, call log), **Console** (lỗi JavaScript của trang), **Network** (request và status).
4. Hỏi: trang lúc fail đang ở màn hình nào? Phần tử có ở đó không? Có lỗi mạng 401/500 không?

## Lỗi hay gặp

- **Chụp ảnh không `await`** → file chưa ghi xong khi bạn attach.
- **Ghi ảnh vào đường dẫn cố định** (`'shot.png'`): mọi test ghi đè lên nhau. Dùng `test.info().outputPath(...)` (xem [pw-test-info](#/syntax/pw-test-info)).
- **Bật `trace: 'on'` cho cả bộ test**: chậm và tốn dung lượng. Dùng `'retain-on-failure'`, chỉ bật `'on'` cho file đang điều tra.
- **Chỉ nhìn ảnh lúc fail mà bỏ qua trace**: ảnh chỉ cho biết **kết quả**; trace cho biết **diễn biến** (click có trúng không, request nào trả lỗi, bước nào chậm).
- **Ảnh chụp canvas bị trắng**: nội dung canvas chưa vẽ xong. Chờ một điều kiện (dữ liệu đã về) trước khi chụp.
