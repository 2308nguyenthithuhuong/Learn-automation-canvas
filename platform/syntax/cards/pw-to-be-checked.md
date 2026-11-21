---
id: pw-to-be-checked
title: toBeChecked() — ô đánh dấu đã được tích
cat: B
summary: Web-first assertion chờ tới khi checkbox hoặc radio ở trạng thái đã chọn (hoặc chưa chọn với { checked: false }).
related: pw-check, pw-get-by-role, pw-to-be-enabled, pw-not, pw-web-first-assertions
---

## Là gì

**Checkbox** (ô đánh dấu) và **radio** (nút chọn một) có hai trạng thái: đã chọn / chưa chọn. **`toBeChecked()`** khẳng định ô **đã chọn**, và chờ tới khi đúng.

Sau khi bấm `check()`, bạn kiểm tra lại bằng `toBeChecked()` để chắc app thực sự ghi nhận (một số app bỏ qua cú bấm khi ô đang bị khoá).

## Cú pháp

```ts
await expect(checkbox).toBeChecked();
await expect(checkbox).toBeChecked({ checked: false });  // must be unchecked
await expect(checkbox).not.toBeChecked();                // same meaning
```

## Ví dụ

```ts
const reviewed = page.getByRole('checkbox', { name: 'Reviewed' });
const submit = page.getByRole('button', { name: 'Submit' });

await expect(reviewed).not.toBeChecked();
await expect(submit).toBeDisabled();

await reviewed.check();
await expect(reviewed).toBeChecked();
await expect(submit).toBeEnabled();
```

## Lỗi hay gặp

- **Kiểm tra bằng class hay chữ "✓"**: giao diện có thể vẽ dấu tích mà ô thật thì chưa chọn. `toBeChecked` đọc trạng thái thật.
- **Locator trỏ vào nhãn** thay vì ô: dùng `getByRole('checkbox', { name })`.
- **`expect(await cb.isChecked()).toBe(true)`** — không chờ. Dùng `await expect(cb).toBeChecked()`.
