---
id: conv-case-tags
title: Quy ước — tag @case:<id> và @steps:<ids> nối test với test case
cat: C
summary: Mỗi test gắn tag '@case:<id>' (test case nào nó tự động hoá) và '@steps:<ids>' (những step id nào, theo thứ tự hiển thị) để reporter gửi kết quả về đúng case và đúng step.
related: pw-tags, pw-reporter, conv-evidence-per-step, conv-worst-outcome-wins, conv-spec-header, regexp-exec, split-join
---

## Là gì

Trong bộ test doanh nghiệp, mỗi spec **tự động hoá một test case** viết sẵn trong công cụ quản lý test case. Sau khi chạy, một **reporter** (chương trình đọc kết quả, xem [pw-reporter](#/syntax/pw-reporter)) phải biết test Playwright nào thuộc case nào, và đã chạy những step nào. Thông tin đó đi qua **tag** ([pw-tags](#/syntax/pw-tags)):

- **`@case:<id>`**: id của test case. Một case lớn có thể được tách thành **nhiều** test cùng tag `@case`; reporter gom chúng lại ([conv-worst-outcome-wins](#/syntax/conv-worst-outcome-wins)).
- **`@steps:<id>,<id>,…`**: các **id** của step mà test này phủ, theo **thứ tự hiển thị** trong case.

Bẫy quan trọng: **step id không phải số thứ tự**. Id được cấp lúc step được tạo; người viết case chèn, xoá, kéo thả step, nên thứ tự hiển thị 1, 2, 3, 4 có thể là id 4, 8, 6, 9. Tag và tên bằng chứng ([conv-evidence-per-step](#/syntax/conv-evidence-per-step)) luôn dùng **id**.

## Cú pháp

```ts
test('<title>', { tag: ['@case:<caseId>', '@steps:<id>,<id>,<id>'] }, async ({ page, problems }) => {
  await test.step('step <id> — <what>', async () => { /* ... */ await attachStepShot(page, <id>, '<name>'); });
});
```

## Ví dụ

| Thứ tự hiển thị | Step id | Nội dung |
|---|---|---|
| 1 | 4 | Đăng nhập, mở Sales Orders |
| 2 | 8 | Mở hàng đầu tiên |
| 3 | 6 | Mở tab Alerts |
| 4 | 9 | Mở tab Details |

```ts
test('first order: alerts and details', { tag: ['@case:9300', '@steps:4,8,6,9'] }, async ({ page }) => {
  await test.step('step 4 — open Sales Orders', async () => { /* ... */ await attachStepShot(page, 4, 'sales orders dashboard'); });
  await test.step('step 8 — open the first row', async () => { /* ... */ await attachStepShot(page, 8, 'first row opened'); });
  // ... steps 6 and 9
});
```

Reporter đọc tag (chạy được):

```ts try
const tags = ['@smoke', '@case:9300', '@steps:4,8,6,9'];
const caseId = tags.find((t) => t.startsWith('@case:'))?.slice('@case:'.length);
const steps = (tags.find((t) => t.startsWith('@steps:'))?.slice('@steps:'.length) ?? '')
  .split(',').map((s) => s.trim()).filter(Boolean);
console.log(caseId, steps);   // 9300 [ '4', '8', '6', '9' ]  — ids, in display order
```

## Lỗi hay gặp

- **Viết `@steps:1,2,3,4`** (số thứ tự) khi id là 4, 8, 6, 9 → kết quả và ảnh chụp bị gửi vào sai step.
- **Quên dấu `@`** (`'case:9300'`) → Playwright yêu cầu tag bắt đầu bằng `@` và báo lỗi.
- **Có dấu cách** (`'@steps:4, 8'`) → tag hợp lệ nhưng reporter tách ra `' 8'`. Viết liền, hoặc reporter phải `trim()`.
- **Đặt case id trong tiêu đề test** thay vì tag → reporter phải đoán bằng regex trên tiêu đề, dễ gãy khi ai đó sửa tiêu đề.
- **Một test không có `@case`** → reporter bỏ qua nó: kết quả của nó không được báo về đâu cả.
