---
id: pw-not
title: .not — đảo ngược một assertion
cat: B
summary: Đặt .not trước matcher để khẳng định điều ngược lại; với web-first, nó chờ tới khi điều đó KHÔNG còn đúng.
related: pw-to-have-count, pw-to-be-visible, pw-expect, pw-web-first-assertions
---

## Là gì

**`.not`** đảo nghĩa của matcher đứng sau: `toBeVisible()` → "đang hiện", `not.toBeVisible()` → "không hiện". Dùng được với mọi matcher, cả web-first lẫn value.

Với web-first, `.not` cũng **chờ**: `await expect(spinner).not.toBeVisible()` chờ tới khi spinner tắt.

## Cú pháp

```ts
await expect(locator).not.toBeVisible();
await expect(locator).not.toHaveText('Loading…');
await expect(locator).not.toHaveClass(/selected/);
expect(value).not.toBe(x);
expect(list).not.toContain('CNF05');
```

## Ví dụ

```ts
// the menu closed
await page.keyboard.press('Escape');
await expect(page.getByRole('menu')).not.toBeVisible();

// the confirmed order no longer carries CNF05 — two ways
const alerts = page.locator('.alert-card');
await expect(alerts.filter({ hasText: 'CNF05' })).toHaveCount(0);    // preferred
const codes = await alerts.allInnerTexts();
expect(codes.join(' ')).not.toContain('CNF05');                       // value, no waiting
```

## .not hay toHaveCount(0)

| Muốn nói | Viết | Ghi chú |
|---|---|---|
| "Không có phần tử nào như thế" | `toHaveCount(0)` | không lỗi strict mode dù có nhiều phần tử |
| "Phần tử này không hiện" | `not.toBeVisible()` hoặc `toBeHidden()` | locator phải khớp tối đa 1 phần tử |
| "Chữ đã thôi là X" | `not.toHaveText('X')` | chờ tới khi khác X |

## Lỗi hay gặp

- **`.not` pass quá sớm**: `not.toBeVisible()` ngay sau `goto` pass vì trang **chưa vẽ** gì, không phải vì phần tử thực sự không có. Hãy kiểm tra trước một dấu hiệu "trang đã tải xong", rồi mới khẳng định "không có".
- **Viết `.not` sau matcher**: `toBeVisible().not` là sai cú pháp. `.not` đứng **trước** matcher.
- **`not.toBeVisible()` cho locator khớp nhiều phần tử** → strict mode violation. Dùng `toHaveCount(0)`.
