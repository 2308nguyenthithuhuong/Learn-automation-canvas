---
id: pw-to-have-count
title: toHaveCount(n) — trang có đúng n phần tử
cat: B
summary: Web-first assertion chờ tới khi locator khớp đúng n phần tử; toHaveCount(0) nghĩa là "không còn cái nào".
related: pw-count, pw-web-first-assertions, pw-not, pw-to-be-visible, pw-filter, pw-locator
---

## Là gì

**`toHaveCount(n)`** khẳng định: "locator này khớp **đúng `n`** phần tử". Nó [chờ](#/syntax/pw-web-first-assertions) cho tới khi số lượng đúng, nên dùng được cả khi danh sách đang tải dần.

Dùng để kiểm tra: "đơn có đúng 2 cảnh báo", "lưới có 7 tab", "không còn thông báo (toast) nào", "spinner đã biến mất" (`toHaveCount(0)`).

## Cú pháp

```ts
await expect(locator).toHaveCount(n);
await expect(locator).toHaveCount(0);                         // none left (or never there)
await expect(locator, 'explain the failure').toHaveCount(2);  // with a message
await expect(locator).toHaveCount(3, { timeout: 10_000 });
```

## Ví dụ

```ts
const cards = page.locator('.alert-card');
await expect(cards).toHaveCount(2);

// exactly one card carries LATE01
await expect(cards.filter({ hasText: 'LATE01' }), 'LATE01 missing or raised twice').toHaveCount(1);

// a confirmed order must NOT carry CNF05
await expect(cards.filter({ hasText: 'CNF05' })).toHaveCount(0);

// wait for a dialog's loading overlay to be gone
const dialog = page.getByRole('dialog');
await expect(dialog.locator('.action-layout__loading')).toHaveCount(0);

// no toast left on screen
await expect(page.locator('#toast-container > *')).toHaveCount(0);
```

## toHaveCount(0) vs not.toBeVisible() vs toBeHidden()

| Mục đích | Viết |
|---|---|
| Không có phần tử nào khớp (trong DOM) | `toHaveCount(0)` |
| Có thể còn trong DOM nhưng không hiện | `toBeHidden()` / `not.toBeVisible()` |

`toHaveCount(0)` chặt hơn: phần tử ẩn mà vẫn nằm trong DOM thì **vẫn được đếm**. Với nhiều phần tử, `toBeHidden()` cũng gặp lỗi strict mode, còn `toHaveCount(0)` thì không.

## Lỗi hay gặp

- **`expect(await loc.count()).toBe(2)`** — đếm một lần, không chờ. Đổi thành `await expect(loc).toHaveCount(2)`.
- **`toHaveCount(0)` pass "quá sớm"**: nếu kiểm tra ngay khi trang chưa vẽ gì, 0 là đúng dù lát nữa phần tử mới xuất hiện. Hãy kiểm tra trước một điều chứng tỏ trang đã tải xong (ví dụ `toBeVisible()` cho tiêu đề), rồi mới `toHaveCount(0)`.
- **Locator quá rộng**: `page.locator('span')` đếm cả span ở chỗ khác trên trang. Giới hạn vào vùng cần đếm (`dialog.locator(...)`).
