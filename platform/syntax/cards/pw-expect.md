---
id: pw-expect
title: expect(...) — câu "tôi khẳng định rằng…" của một test
cat: B
summary: Hàm kiểm tra (assertion) của Playwright; test fail ngay khi điều được khẳng định không đúng.
related: pw-web-first-assertions, pw-value-assertions, pw-expect-message, pw-not, pw-expect-soft, async-await
---

## Là gì

Một test có hai phần: **làm** (mở trang, bấm, gõ) và **kiểm tra** (kết quả có đúng không). Phần kiểm tra viết bằng hàm **`expect`**. Mỗi lần gọi `expect(...)` là một **assertion** (lời khẳng định): "tôi khẳng định cái này phải như thế này". Nếu đúng, test chạy tiếp. Nếu sai, test **dừng và fail**, kèm thông báo "mong đợi gì, nhận được gì".

Không có `expect`, test chỉ chứng minh "bấm được", không chứng minh "app làm đúng".

`expect` có hai dạng lớn, rất khác nhau:

| Dạng | Bạn đưa vào | Có chờ không? | Ví dụ |
|---|---|---|---|
| **Web-first** | một `Locator` hoặc `page` | **Có**, hỏi lại trang tới khi đúng hoặc hết giờ | `await expect(card).toBeVisible()` |
| **Value** (giá trị) | một giá trị đã đọc xong (chuỗi, số, mảng…) | **Không**, so sánh một lần | `expect(names).toEqual([...])` |

Xem chi tiết ở [web-first vs value](#/syntax/pw-web-first-assertions).

## Cú pháp

```ts
import { expect, test } from '@playwright/test';   // or from your project's fixtures file

await expect(locatorOrPage).matcher(expected);        // web-first: ALWAYS await
expect(value).matcher(expected);                      // value: no await needed
expect(value, 'what went wrong, in words').matcher(expected);   // with a message
```

- `matcher` là **hàm so sánh**: `toBe`, `toEqual`, `toHaveText`, `toBeVisible`…
- `expect` được **import** (nhập vào) từ thư viện `@playwright/test`. Trong practice kit, `test` và `expect` được nhập từ `'@fixtures'` (bản mở rộng của project), nhưng `expect` vẫn là cùng một hàm.

## Ví dụ

```ts
import { expect, test } from '@playwright/test';

test('the order panel shows the right order', async ({ page }) => {
  await page.goto('/');

  // web-first: waits up to expect.timeout for the text
  await expect(page.locator('#order-key')).toHaveText('SO-10042');

  // value: read once, then compare
  const tabs = await page.locator('.tab-title').allInnerTexts();
  expect(tabs).toContain('Alerts');
  expect(tabs.length).toBeGreaterThan(3);
});
```

Một bài A dùng `expect` cho dữ liệu thuần (không có trang):

```ts
import { expect } from '@playwright/test';

const total = [100, 150].reduce((sum, q) => sum + q, 0);
expect(total, 'the order lines should add up to 250').toBe(250);
```

## Lỗi hay gặp

- **Quên `await` trước web-first assertion**: `expect(card).toBeVisible();` không chờ, test có thể kết thúc trước khi kiểm tra xong, và lỗi bị nuốt. Luôn viết `await expect(locator)…`.
- **Gọi `expect` mà không có matcher**: `expect(x);` không kiểm tra gì cả. Phải có `.toBe(...)`, `.toBeVisible()`…
- **Import nhầm `expect`** từ thư viện khác (ví dụ của một framework test khác): matcher như `toBeVisible` sẽ không có. Nhập từ `@playwright/test` hoặc từ fixtures của project.
- **Dùng `if` thay cho `expect`**: `if (text !== 'Open') console.log('sai')` không làm test fail. Muốn test fail thì dùng `expect`.
