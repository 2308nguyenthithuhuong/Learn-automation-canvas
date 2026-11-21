---
id: kit-attach-step-shot
title: attachStepShot(page, step, name) — ảnh chụp làm bằng chứng cho một step
cat: C
summary: Chụp màn hình và đính vào kết quả test với tên "step-<id> — <name>", để reporter biết ảnh thuộc step nào của test case.
related: conv-evidence-per-step, conv-case-tags, pw-screenshot-trace, pw-test-info, pw-step, regexp-replace, template-literal
---

## Là gì

Test case trong công cụ quản lý test được chia thành các **step** có số (step 1, 2, 3…). Người duyệt kết quả muốn thấy **bằng chứng** (evidence) cho từng step: ảnh màn hình lúc step đó đạt.

**`attachStepShot(page, 3, 'panel opened')`** chụp trang, lưu file ảnh vào thư mục kết quả của test, rồi **đính kèm** (attach) nó với tên chuẩn **`step-3 — panel opened`**. Reporter của bộ test đọc tên đó (regex `/^step-(\d+) — /`) để gửi ảnh lên đúng step.

## Cú pháp

```ts
import { attachStepShot } from '@fixtures';

attachStepShot(page: Page, step: number, name: string): Promise<void>

await attachStepShot(page, 2, 'alerts tab');   // attachment "step-2 — alerts tab"
```

## Bên trong — từng bước

1. `test.info()` — lấy thông tin test đang chạy ([testInfo](#/syntax/pw-test-info)).
2. Tạo **slug** (tên file an toàn) từ `name`: viết thường, thay mọi chuỗi ký tự không phải chữ/số bằng `-` ([replace](#/syntax/regexp-replace)).
3. `info.outputPath(\`step-${step}-${slug}-${n}.png\`)` — đường dẫn trong thư mục output riêng của test; `n` là số attachment hiện có + 1, để hai ảnh cùng tên không đè nhau.
4. `await page.screenshot({ path: file })` ([screenshot](#/syntax/pw-screenshot-trace)).
5. `await info.attach(\`step-${step} — ${name}\`, { path: file, contentType: 'image/png' })` — tên đính kèm dùng **dấu gạch dài `—`**.

```ts try
function attachmentNames(step: number, name: string, existing: number) {
  const slug = name.toLowerCase().replace(/\W+/g, '-');
  return {
    file: `step-${step}-${slug}-${existing + 1}.png`,
    attachment: `step-${step} — ${name}`,
  };
}
console.log(attachmentNames(5, 'Panel opened (SO-10004)', 2));
// the reporter side recognises it:
console.log(/^step-(\d+) — /.exec('step-12 — alerts tab')?.[1]);   // '12'
```

## Ví dụ

```ts
test('stage and alerts of SO-10004', { tag: ['@case:9001', '@steps:1,2'] }, async ({ page }) => {
  await openAuthenticatedApp(page);
  const grid = widget(page, 'SO');

  await test.step('Step 1: the order is In Transit', async () => {
    await openGridRow(page, grid, 3);
    expect(await rowDetailValue(page, 'Active Stage'), 'SO-10004 stage').toBe('In Transit');
    await expandRowDetailSections(page);           // show what was read
    await attachStepShot(page, 1, 'details of SO-10004');
  });

  await test.step('Step 2: it carries DUE-SOON', async () => {
    await openDetailsTab(page, 'Alerts');
    await attachStepShot(page, 2, 'alerts of SO-10004');
  });
});
```

## Bẫy nó chặn giúp bạn

- **Ảnh không gắn được với step**: tên tự đặt kiểu `'screenshot1'` không cho reporter biết step nào. Tên chuẩn thì có.
- **Hai ảnh cùng step ghi đè nhau**: số thứ tự trong tên file tránh điều đó.

## Lỗi hay gặp

- **Chụp trước khi màn hình xong**: chụp ngay sau một cú click thường ra ảnh còn skeleton. Chụp **sau** assertion của step — assertion pass nghĩa là màn hình đã đúng.
- **Số step không khớp tag `@steps:`**: ảnh `step-4` trong test có `@steps:1,2` sẽ bị reporter coi là thừa. Xem [tag test case](#/syntax/conv-case-tags).
- **Quên `await`**: test có thể kết thúc trước khi ảnh được đính → thiếu bằng chứng. Luôn `await attachStepShot(...)`.
- **Chụp khi section thông tin đang thu gọn**: ảnh không cho thấy giá trị bạn đã đọc. Gọi `expandRowDetailSections(page)` trước (xem [rowDetailValue](#/syntax/kit-row-detail-value)).
