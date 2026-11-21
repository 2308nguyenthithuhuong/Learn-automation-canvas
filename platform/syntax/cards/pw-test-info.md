---
id: pw-test-info
title: test.info() / testInfo — thông tin về test đang chạy, outputPath, attach
cat: B
summary: test.info() trả về object testInfo của test đang chạy — tên, tag, trạng thái, thư mục output riêng (outputPath) và hàm attach để đính kèm bằng chứng vào báo cáo.
related: pw-screenshot-trace, pw-tags, pw-hooks, pw-reporter, pw-storage-state, pw-step
---

## Là gì

Khi test đang chạy, Playwright giữ một object **`testInfo`** mô tả nó. Bạn lấy object này bằng:

- `test.info()` — gọi ở bất kỳ đâu trong lúc test chạy (trong test, hook, hàm tiện ích);
- tham số thứ hai của test/hook: `async ({ page }, testInfo) => ...`.

Những thứ hay dùng:

| Thuộc tính / hàm | Ý nghĩa |
|---|---|
| `title` | tên test |
| `tags` | các tag, ví dụ `['@smoke']` (xem [pw-tags](#/syntax/pw-tags)) |
| `status` | trong `afterEach`: `'passed'`, `'failed'`, `'timedOut'`, `'skipped'` |
| `retry` | lần chạy lại thứ mấy (0 = lần đầu) |
| `timeout` / `setTimeout(ms)` | ngân sách thời gian của test |
| `outputPath(...parts)` | đường dẫn tới một file **trong thư mục riêng của test** |
| `attach(name, { path \| body, contentType })` | đính kèm một file/nội dung vào báo cáo |
| `attachments` | danh sách các đính kèm đã có |

**Đính kèm** (attachment) là bằng chứng: ảnh chụp từng bước, file JSON đọc được, log. Chúng hiện trong báo cáo HTML/trace, và reporter đọc được qua `result.attachments` (xem [pw-reporter](#/syntax/pw-reporter)).

## Cú pháp

```ts
const info = test.info();

info.outputPath('shot.png')                   // <thư mục test>/shot.png
info.outputPath('.auth', 'practice.json')     // <thư mục test>/.auth/practice.json

await info.attach('tên hiển thị', { path: file, contentType: 'image/png' });   // từ file
await info.attach('order.json', { body: JSON.stringify(data), contentType: 'application/json' }); // từ nội dung

test.afterEach(async ({}, testInfo) => { console.log(testInfo.status); });
```

## Ví dụ

Chụp màn hình làm bằng chứng cho một bước (như `attachStepShot` của practice kit):

```ts
async function attachStepShot(page: Page, step: number, name: string): Promise<void> {
  const info = test.info();
  const slug = name.toLowerCase().replace(/\W+/g, '-');
  const file = info.outputPath(`step-${step}-${slug}-${info.attachments.length + 1}.png`);
  await page.screenshot({ path: file });
  await info.attach(`step-${step} — ${name}`, { path: file, contentType: 'image/png' });
}
```

Lưu storage state vào thư mục của test rồi đính kèm:

```ts
const file = test.info().outputPath('.auth', 'practice.json');
await context.storageState({ path: file });
await test.info().attach('storage state', { path: file, contentType: 'application/json' });
```

Tên file an toàn được tạo bằng regex thuần — thử ở đây:

```ts try
const name = 'Open order SO-10042 (details)';
const slug = name.toLowerCase().replace(/\W+/g, '-');
console.log(`step-3-${slug}-1.png`);   // step-3-open-order-so-10042-details--1.png
```

## Vì sao dùng outputPath?

Mỗi test có **thư mục output riêng** (trong `outputDir` của config). Ghi file vào đó thì hai test không ghi đè file của nhau, và Playwright dọn thư mục trước mỗi lần chạy. Ghi vào một đường dẫn cố định như `'shot.png'` thì file nằm lung tung trong project và bị ghi đè.

## Lỗi hay gặp

- **Gọi `test.info()` ngoài lúc test chạy** (ở cấp file, ngoài test) → lỗi "test.info() can only be called while test is running".
- **Quên `await` trước `attach`** → đính kèm có thể không kịp ghi trước khi test kết thúc.
- **`attach` với `path` của file chưa tồn tại** (ví dụ quên `await page.screenshot`) → lỗi ENOENT.
- **Thiếu `contentType`**: báo cáo không biết hiển thị ảnh hay văn bản. Ghi rõ `'image/png'`, `'application/json'`, `'text/plain'`.
- **Đọc `testInfo.status` ngay trong test**: lúc đó luôn là `'passed'` (chưa kết thúc). Đọc nó trong `afterEach`.
