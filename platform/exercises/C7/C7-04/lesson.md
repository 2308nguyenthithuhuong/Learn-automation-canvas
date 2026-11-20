# C7-04 — Gom bằng chứng theo step

`attachStepShot(page, 5, 'panel opened')` đính một ảnh tên `step-5 — panel opened` vào test. Reporter của bộ test dùng **tên** đó để biết ảnh thuộc step nào, rồi gửi ảnh lên đúng step của test case.

Trong reporter, các attachment của một lần chạy nằm ở `result.attachments` [B]:

```ts
onTestEnd(test: TestCase, result: TestResult) {
  for (const a of result.attachments) {
    a.name;          // 'step-5 — panel opened', 'trace', 'screenshot', ...
    a.contentType;   // 'image/png', 'text/plain', ...
    a.path ?? a.body // file trên đĩa, hoặc nội dung trong bộ nhớ
  }
}
```

Nhận ra tên bằng chứng bằng một regex có neo [A]: `/^step-(\d+) — /` — chú ý `\d+` (một **hoặc nhiều** chữ số: step id có thể là `12`) và dấu gạch dài `—`.

Một step **không có bằng chứng** cũng là thông tin quan trọng (ai đó quên chụp, hoặc step chưa chạy tới). Vì vậy danh sách step lấy từ tag `@steps:3,5` của test, rồi bằng chứng được xếp vào.

## Đề bài

Nền tảng chạy một bộ test cố định cùng reporter của bạn. Ghi `evidence.json` vào `process.env.RUN_OUTPUT`, dạng **case → step → tên các bằng chứng** (theo thứ tự đính):

```json
{
  "9400": { "3": ["step-3 — grid opened"], "5": ["step-5 — panel opened", "step-5 — alerts tab"] },
  "9401": { "1": ["step-1 — signed in"], "2": [] }
}
```

1. Mọi step trong tag `@steps:` của test đều có mặt, kể cả khi không có bằng chứng (`[]`).
2. Attachment không theo mẫu `step-<id> — …` thì bỏ qua.
3. Một case có thể trải trên nhiều test: gộp lại.

Starter có hai lỗi: regex chỉ bắt **một** chữ số, và chỉ tạo step khi có bằng chứng.

## Kiểm tra ẩn

- `evidence.json` đúng như mô tả cho cả hai case (kể cả step 12 và step rỗng).
- Luật: đọc `result.attachments` và tag `@steps:`; không viết cứng id.
