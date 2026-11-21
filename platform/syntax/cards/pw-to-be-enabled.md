---
id: pw-to-be-enabled
title: toBeEnabled() / toBeDisabled() — nút có bấm được không
cat: B
summary: Web-first assertion chờ tới khi phần tử bật (enabled, dùng được) hoặc bị khoá (disabled).
related: pw-to-be-checked, pw-is-visible, pw-auto-waiting, pw-click, pw-not, pw-web-first-assertions
---

## Là gì

Một nút hay ô nhập có thể bị **khoá** (disabled): hiện trên trang nhưng bấm/gõ không được. Đây thường là một **quy tắc nghiệp vụ** cần kiểm thử: "nút Submit bị khoá cho tới khi tích ô Reviewed", "người dùng chỉ đọc (read-only) không bấm được Delete".

- **`toBeDisabled()`**: phần tử đang bị khoá (thuộc tính `disabled`, hoặc `aria-disabled="true"`).
- **`toBeEnabled()`**: phần tử dùng được.

Cả hai đều [web-first](#/syntax/pw-web-first-assertions).

## Cú pháp

```ts
await expect(locator).toBeDisabled();
await expect(locator).toBeEnabled();
await expect(locator).toBeEnabled({ enabled: false });   // same as toBeDisabled()
```

## Ví dụ

```ts
const submit = page.getByRole('button', { name: 'Submit' });
await expect(submit).toBeDisabled();       // rule: not before review

await page.getByRole('checkbox', { name: 'Reviewed' }).check();
await expect(submit).toBeEnabled();        // rule: allowed after review
```

Ô chỉ đọc: kiểm tra một trường không sửa được

```ts
const qty = page.getByRole('textbox', { name: 'Quantity' });
await expect(qty).toBeDisabled();
// or, when the app uses readonly instead of disabled:
expect(await qty.isEditable()).toBe(false);
```

## Lỗi hay gặp

- **Thử `click()` để chứng minh nút bị khoá**: `click()` sẽ **chờ** nút bật lên, rồi hết giờ sau `actionTimeout`. Test vừa chậm vừa khó đọc. Kiểm tra bằng `toBeDisabled()`.
- **Nhầm disabled với hidden**: nút bị khoá vẫn `toBeVisible()`. Nút bị ẩn thì không bấm được nhưng cũng không phải "disabled".
- **App vẽ nút "xám" bằng CSS** mà không đặt `disabled`/`aria-disabled`: `toBeDisabled()` fail. Đó có thể là một lỗi thật (bàn phím vẫn bấm được) — đáng báo lại.
