---
id: pw-to-be-visible
title: toBeVisible() / toBeHidden() — phần tử có đang hiện không
cat: B
summary: Web-first assertion chờ tới khi phần tử hiện ra (toBeVisible) hoặc ẩn đi / biến mất (toBeHidden).
related: pw-web-first-assertions, pw-not, pw-to-be-attached, pw-to-have-count, pw-is-visible, pw-css-selectors
---

## Là gì

**`toBeVisible()`** khẳng định: "phần tử này đang **hiện** trên trang". Playwright coi một phần tử là *visible* (nhìn thấy được) khi nó có kích thước khác 0 và không bị `visibility: hidden` hay `display: none`.

**`toBeHidden()`** là ngược lại: phần tử **không hiện**, hoặc **không có trong trang** (DOM) chút nào. Cả hai đều là [web-first](#/syntax/pw-web-first-assertions): chúng chờ tới khi đúng.

Tester dùng chúng để kiểm tra "thông báo thành công đã hiện", "hộp thoại đã đóng", "spinner đã tắt".

## Cú pháp

```ts
await expect(locator).toBeVisible();
await expect(locator).toBeVisible({ timeout: 10_000 });   // wait longer than expect.timeout
await expect(locator).toBeHidden();                       // hidden OR not in the DOM
await expect(locator).not.toBeVisible();                  // same meaning as toBeHidden()
```

## Ví dụ

```ts
await page.goto('/');
await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();

// A menu closes on Escape
await page.keyboard.press('Escape');
await expect(page.getByRole('menu')).toBeHidden();
```

Ba "mức" khác nhau của một hàng bị thu gọn (collapsed) trong panel:

```ts
const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
await expect(row).toBeAttached();   // it IS in the DOM
await expect(row).toBeHidden();     // but not shown (section collapsed)
```

## Bảng: phần tử nào là "visible"

| Tình huống | `toBeVisible` | `toBeHidden` |
|---|---|---|
| Hiện bình thường | pass | fail |
| Có trong DOM, `display: none` | fail | pass |
| Không có trong DOM | fail | pass |
| Kích thước 0×0 | fail | pass |
| Bị phần tử khác che | **pass** ⚠️ | fail |
| Nằm ngoài vùng cuộn màn hình | **pass** ⚠️ | fail |

## Lỗi hay gặp

- **Locator khớp nhiều phần tử** → lỗi *strict mode violation*. Thu hẹp locator (`filter`, `first()`…) trước khi assert.
- **Nghĩ `textContent()` đọc được nghĩa là đang hiện**: `textContent` đọc cả phần tử ẩn. Muốn chắc là người dùng thấy, dùng `toBeVisible()`.
- **Dùng `:visible` trong CSS rồi lại `toBeHidden()`**: locator `'.toast:visible'` không bao giờ khớp phần tử ẩn, nên `toBeHidden` luôn pass, kiểm tra trở nên vô nghĩa.
- **`expect(await loc.isVisible()).toBe(true)`** — không chờ. Dùng `await expect(loc).toBeVisible()`.
