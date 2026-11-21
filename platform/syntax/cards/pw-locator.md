---
id: pw-locator
title: page.locator(css) — mô tả cách tìm một phần tử trên trang
cat: B
summary: Tạo một locator (công thức tìm phần tử) từ bộ chọn CSS; locator có thể lồng nhau để tìm trong một vùng (scope).
related: pw-css-selectors, pw-get-by-role, pw-filter, pw-first-nth, pw-strict-mode, pw-auto-waiting
---

## Là gì

Muốn bấm nút, gõ chữ hay kiểm tra nội dung, test phải **tìm được phần tử** (element) trên trang. Một **locator** là một *công thức tìm*, không phải bản thân phần tử. Ví dụ: "ô input có id `usernameInput`".

Điểm quan trọng: tạo locator **không tìm gì cả** và không cần `await`. Playwright chỉ đi tìm khi bạn **dùng** nó (`click()`, `fill()`, `expect(...)`), và tìm lại mỗi lần dùng. Vì vậy locator luôn thấy trạng thái mới nhất của trang, kể cả khi app vẽ lại.

`page.locator(css)` nhận một **bộ chọn CSS** (CSS selector), tức cú pháp mô tả phần tử theo tên thẻ, id, class, thuộc tính. Xem chi tiết ở [pw-css-selectors](#/syntax/pw-css-selectors).

## Cú pháp

```ts
const el = page.locator('css selector');            // tìm trong cả trang
const inner = el.locator('css selector');           // tìm BÊN TRONG el (lồng nhau)
const row = page.locator('tr', { hasText, has });   // kèm điều kiện lọc (xem pw-filter)
const btn = scope.getByRole('button', { name });    // mọi hàm getBy... cũng gọi được trên một locator
```

## Ví dụ

```ts
await page.locator('#usernameInput').fill('learner');        // theo id
await page.locator('#submitUsernameButton').click();
await expect(page.locator('.filter-summary')).toHaveText('1 rule: Sales Order Number Is SO-10003');
```

**Tìm trong một vùng (scope)**: đầu tiên khoanh vùng, sau đó tìm bên trong. Cách này tránh nhầm khi trang có nhiều nút cùng tên ở nhiều widget.

```ts
const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });  // scope = hộp thoại
await dialog.getByRole('button', { name: 'Add Rule' }).click();
const rule = dialog.locator('.rule-entry');                            // scope lồng tiếp
await rule.locator('.rule-entry__comparison input').fill('SO-10003');
await expect(dialog.locator('.action-layout__loading')).toHaveCount(0); // chờ hết biểu tượng đang tải
```

Một hàm nhận scope làm tham số — dùng lại được cho mọi widget:

```ts
import type { Locator } from '@playwright/test';

function headerTitle(scope: Locator): Locator {
  return scope.locator('.widget-header__title');   // không await: chỉ trả về công thức
}
```

## Locator vs phần tử

| | Locator | Phần tử (ElementHandle) |
|---|---|---|
| Tạo ra bằng | `page.locator(...)`, `getByRole(...)` | API cũ `page.$(...)` |
| Khi trang vẽ lại | tìm lại, vẫn đúng | trỏ vào phần tử cũ, đã chết |
| Tự chờ | có | không |

Luôn dùng locator.

## Lỗi hay gặp

- **`await page.locator(...)`**: không sai cú pháp nhưng vô nghĩa — locator không phải Promise. `await` đặt trước **hành động**: `await page.locator('#x').click()`.
- **Bộ chọn khớp nhiều phần tử** rồi gọi `click()` → lỗi *strict mode violation*. Thu hẹp lại bằng scope, [filter](#/syntax/pw-filter), hoặc [first/nth](#/syntax/pw-first-nth). Xem [pw-strict-mode](#/syntax/pw-strict-mode).
- **Dùng class sinh tự động** (`.css-1x9k2`) → đổi mỗi lần build. Ưu tiên [getByRole](#/syntax/pw-get-by-role), id ổn định, hoặc class có ý nghĩa.
- **Tìm trong cả trang khi đáng lẽ tìm trong scope**: `page.locator('input')` lấy mọi input; `rule.locator('input')` chỉ lấy input của dòng rule đó.
- **Locator CSS thấy cả phần tử ẩn**: CSS đọc DOM, kể cả phần bị ẩn — khác với `getByRole`. Đó là lý do có `:visible` và [toBeHidden](#/syntax/pw-to-be-visible).
