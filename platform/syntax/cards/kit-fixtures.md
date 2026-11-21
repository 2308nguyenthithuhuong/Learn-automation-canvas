---
id: kit-fixtures
title: import { test, expect } from '@fixtures' — test của bộ framework, kèm fixture problems
cat: C
summary: Mọi spec của framework lấy test và expect từ '@fixtures' thay vì '@playwright/test', để có thêm fixture problems ghi lại mọi lỗi console, lỗi trang và response hỏng.
related: kit-significant, conv-import-fixtures, conv-significant-problems, pw-fixtures, pw-page-on, pw-test, import-export
---

## Là gì

Playwright cho sẵn `test` và `expect` trong gói `@playwright/test`. Bộ framework của bạn **mở rộng** (extend) `test` đó một lần trong file `fixtures.ts`, rồi mọi spec dùng bản mở rộng:

```ts
import { test, expect } from '@fixtures';
```

`@fixtures` là một **bí danh đường dẫn** (path alias, khai báo trong `tsconfig.json`), trỏ tới `practice-kit/kit/fixtures.ts`. Bản `test` ở đây có thêm một **fixture** (đồ dùng mà Playwright chuẩn bị cho test, xem [fixtures](#/syntax/pw-fixtures)) tên là **`problems`**: một object ghi lại **mọi thứ trang web than phiền** trong lúc test chạy:

| Thuộc tính | Chứa gì | Ví dụ |
|---|---|---|
| `problems.consoleErrors` | các dòng `console.error` của trang | `'Cannot read properties of undefined'` |
| `problems.pageErrors` | lỗi JavaScript không ai bắt (uncaught) | `'widget is not defined'` |
| `problems.failedResponses` | mọi response HTTP có mã ≥ 400 | `'500 http://…/api/broken'` |

Vì sao tester cần nó: một màn hình có thể **trông** đúng trong khi bên dưới app đang ném lỗi. Cuối mỗi spec, bạn kiểm tra `problems` rỗng (sau khi lọc nhiễu bằng [significant](#/syntax/kit-significant)) để bắt những bug "im lặng" đó.

## Cú pháp

```ts
import { test, expect } from '@fixtures';                       // instead of '@playwright/test'
import { attachStepShot, automatedOn, restoreQuietly, significant } from '@fixtures';

test('title', async ({ page, problems }) => {   // ask for `problems` like you ask for `page`
  // ... the test ...
  expect(significant(problems.consoleErrors), 'the page logged console errors').toEqual([]);
});
```

Kiểu của fixture:

```ts
type PageProblems = {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
};
```

## Bên trong — từng bước

`fixtures.ts` làm đúng những việc sau (bạn tự viết được nếu cần):

1. `base.extend<{ problems: PageProblems }>({ ... })` — tạo một `test` mới từ `test` gốc (`base`), khai báo thêm một fixture. Xem [fixtures](#/syntax/pw-fixtures).
2. Trong hàm fixture, nhận `page` (fixture có sẵn) và tạo object rỗng `{ consoleErrors: [], pageErrors: [], failedResponses: [] }`.
3. Gắn ba bộ nghe sự kiện bằng [page.on](#/syntax/pw-page-on) **trước khi** test chạy dòng nào:
   - `page.on('console', msg => ...)` — chỉ giữ `msg.type() === 'error'`;
   - `page.on('pageerror', err => ...)` — giữ `err.message`;
   - `page.on('response', res => ...)` — giữ `` `${res.status()} ${res.url()}` `` khi `res.status() >= 400`.
4. `await use(problems)` — trao object cho test. Test chạy trong lúc `use` đang chờ; các bộ nghe cứ đẩy thêm vào mảng.
5. File cuối cùng `export { expect }` lại, để spec chỉ cần một dòng import.

```ts
export const test = base.extend<{ problems: PageProblems }>({
  problems: async ({ page }, use) => {
    const problems: PageProblems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    page.on('console', (msg) => { if (msg.type() === 'error') problems.consoleErrors.push(msg.text()); });
    page.on('pageerror', (err) => problems.pageErrors.push(err.message));
    page.on('response', (res) => { if (res.status() >= 400) problems.failedResponses.push(`${res.status()} ${res.url()}`); });
    await use(problems);
  },
});
```

## Ví dụ

```ts
import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';

automatedOn('practice-test');

test('the app boots without errors', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  await expect(page.locator('app-main-navigation')).toBeVisible();

  expect(significant(problems.consoleErrors), 'the page logged console errors').toEqual([]);
  expect(significant(problems.pageErrors), 'uncaught page errors').toEqual([]);
  expect(significant(problems.failedResponses), 'failed HTTP responses').toEqual([]);
});
```

## Bẫy nó chặn giúp bạn

- **Lỗi xảy ra lúc tải trang đầu tiên**: bộ nghe được gắn trước khi test chạy, nên lỗi trong `page.goto` đầu tiên cũng được ghi. Nếu bạn tự `page.on(...)` sau `goto`, bạn đã bỏ lỡ chúng.
- **Lỗi API bị giao diện che**: app nhận 500 nhưng vẫn vẽ màn hình cũ. `failedResponses` vẫn ghi `500 …`.

## Lỗi hay gặp

- **Import nhầm từ `@playwright/test`**: test vẫn chạy, nhưng `problems` là `undefined` → *Cannot read properties of undefined (reading 'consoleErrors')*. Sửa: `import { test, expect } from '@fixtures'`.
- **Trộn hai nguồn**: `test` từ `@fixtures` nhưng `expect` từ `@playwright/test` — chạy được nhưng sai convention, reviewer sẽ yêu cầu sửa. Lấy cả hai từ `@fixtures`.
- **Quên xin fixture**: viết `async ({ page }) =>` rồi dùng `problems` → lỗi biên dịch *Cannot find name 'problems'*. Thêm `problems` vào dấu ngoặc nhọn.
- **So sánh mảng thô với `[]`**: `expect(problems.consoleErrors).toEqual([])` sẽ fail vì nhiễu đã biết. Luôn bọc bằng [significant](#/syntax/kit-significant).
