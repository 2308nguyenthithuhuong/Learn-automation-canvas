---
id: pw-cli
title: npx playwright test — chạy test từ dòng lệnh
cat: B
summary: Lệnh chạy các spec Playwright, kèm các tuỳ chọn hay dùng như --grep, --headed, --ui và show-trace.
related: pw-config, pw-tags, pw-screenshot-trace, pw-reading-errors
---

## Là gì

Bạn viết test trong file `*.spec.ts`, nhưng file đó không tự chạy. Bạn cần gõ một **lệnh** (command) trong cửa sổ dòng lệnh (terminal) để Playwright tìm các spec, mở trình duyệt, chạy từng test và in kết quả.

- `npx` là công cụ đi kèm Node.js, dùng để chạy một chương trình đã cài trong project (ở đây là `playwright`).
- `playwright test` là "trình chạy test" (test runner) của Playwright. Nó đọc file cấu hình `playwright.config.ts` (xem [pw-config](#/syntax/pw-config)) để biết spec nằm ở đâu, app ở địa chỉ nào…

Ở platform học này, nút **Chạy** gõ lệnh giúp bạn. Nhưng ở dự án thật, bạn sẽ gõ nó hằng ngày, nên cần thuộc các tuỳ chọn chính.

## Cú pháp

```ts
npx playwright test                         // chạy MỌI spec
npx playwright test orders.spec.ts          // chỉ một file
npx playwright test orders.spec.ts:12       // chỉ test ở dòng 12 của file
npx playwright test --grep @smoke           // chỉ test có tên/tag khớp @smoke
npx playwright test --grep-invert @slow     // bỏ test khớp @slow
npx playwright test --headed                // hiện cửa sổ trình duyệt
npx playwright test --ui                    // mở giao diện UI mode
npx playwright test --project=chromium      // chỉ một project trong config
npx playwright show-trace trace.zip         // mở file trace để xem lại
npx playwright show-report                  // mở báo cáo HTML (nếu reporter là html)
```

## Các tuỳ chọn quan trọng

| Tuỳ chọn | Ý nghĩa | Khi nào dùng |
|---|---|---|
| `--grep <mẫu>` | chỉ chạy test mà **tên đầy đủ** (gồm cả tag) khớp mẫu | chạy nhóm `@smoke` trước khi deploy |
| `--headed` | mở trình duyệt có cửa sổ (mặc định chạy ẩn: headless) | muốn nhìn tận mắt test bấm gì |
| `--ui` | giao diện chạy từng test, xem lại từng bước, có "time travel" | khi viết và sửa test |
| `--debug` | dừng ở từng lệnh, mở Playwright Inspector | dò lỗi locator |
| `--workers=1` | chạy tuần tự một tiến trình | test dùng chung dữ liệu |
| `--retries=2` | chạy lại test fail tối đa 2 lần | CI không ổn định (đừng dùng để giấu lỗi) |

## Ví dụ

```ts
// Chạy nhóm smoke, nhìn trình duyệt chạy:
npx playwright test --grep @smoke --headed

// Kết quả in ra (reporter 'list'):
//   ✓  1 home.spec.ts:3:5 › the home screen welcomes the user @smoke (1.2s)
//   ✘  2 orders.spec.ts:8:5 › open an order @smoke (5.4s)
//   1 failed, 1 passed (7.1s)

// Một test fail có trace → mở lại để xem từng bước:
npx playwright show-trace test-results/orders-open-an-order/trace.zip
```

`--grep` nhận một **biểu thức chính quy** (regular expression). Bạn có thể thử cách nó lọc tên test ngay dưới đây:

```ts try
const titles = [
  'home › the home screen welcomes the user @smoke',
  'orders › open an order @smoke @regression',
  'orders › delete an order @regression',
];
const grep = /@smoke/;
console.log(titles.filter((t) => grep.test(t)));
// --grep "@smoke|@critical" nghĩa là "khớp một trong hai"
const either = /@smoke|@critical/;
console.log(titles.filter((t) => either.test(t)).length);
```

## Lỗi hay gặp

- **Gõ `playwright test` không có `npx`** → terminal báo "command not found" vì `playwright` chỉ được cài trong project. Dùng `npx playwright test` (hoặc script trong `package.json`).
- **`--grep smoke` khớp nhiều hơn mong đợi**: nó cũng khớp test có chữ "smoke" trong tên. Dùng tag có `@` (`@smoke`) cho rõ ràng.
- **Chạy từ sai thư mục** → "No tests found". Lệnh phải chạy ở thư mục chứa `playwright.config.ts` (hoặc chỉ `--config`).
- **Lạm dụng `--retries`**: test lúc pass lúc fail là test có lỗi (thường là thiếu chờ). Sửa nguyên nhân, đừng che bằng chạy lại.
- **Mở `show-trace` khi không có trace**: trace chỉ được ghi nếu config/`test.use` bật `trace` (xem [pw-screenshot-trace](#/syntax/pw-screenshot-trace)).
