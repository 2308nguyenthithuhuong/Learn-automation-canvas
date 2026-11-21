---
id: conv-import-fixtures
title: Quy ước — import test và expect từ '@fixtures', không từ '@playwright/test'
cat: C
summary: Mọi spec của framework lấy test, expect và các helper chung từ '@fixtures' để có fixture problems và các quy ước của bộ test; '@playwright/test' chỉ dùng cho kiểu (type).
related: kit-fixtures, pw-fixtures, import-export, tsconfig-paths, conv-significant-problems
---

## Là gì

Playwright cung cấp `test` và `expect` trong gói `@playwright/test`. Một bộ test doanh nghiệp thường **mở rộng** `test` đó (thêm **fixture**: những thứ được chuẩn bị sẵn cho mỗi test, xem [pw-fixtures](#/syntax/pw-fixtures)) và đặt nó trong một file chung. Ở nền tảng này, file đó là `kit/fixtures.ts`, gọi bằng **đường dẫn tắt** (alias) `@fixtures` (xem [tsconfig-paths](#/syntax/tsconfig-paths)).

Quy ước: **mọi** spec import `test` và `expect` từ `@fixtures`. Lý do:

- Chỉ `test` của `@fixtures` mới có fixture **`problems`** (lỗi console, lỗi trang, response hỏng ghi lại từ đầu test). Import nhầm từ `@playwright/test` thì `problems` không tồn tại.
- Cùng file đó có `significant`, `automatedOn`, `attachStepShot`, `restoreQuietly`: mọi spec dùng chung một bộ.
- Khi bộ test thêm một fixture mới cho mọi người, không spec nào phải sửa.

| Import từ | Dùng cho |
|---|---|
| `@fixtures` | `test`, `expect`, `significant`, `automatedOn`, `attachStepShot`, `restoreQuietly` |
| `@env` | `ENVIRONMENT`, `patience`, `FAST` |
| `@utils/app`, `@utils/role`, `@utils/grid`, `@utils/dashboard`, `@utils/loading`, `@utils/seed`, `@utils/payloads`, `@utils/orders` | các helper của framework |
| `@playwright/test` | **chỉ kiểu**: `import type { Locator, Page } from '@playwright/test'` |

## Cú pháp

```ts
import { attachStepShot, automatedOn, expect, restoreQuietly, significant, test } from '@fixtures';
import { patience } from '@env';
import { openAuthenticatedApp } from '@utils/app';
import type { Locator } from '@playwright/test';
```

## Ví dụ

```ts
import { automatedOn, expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';

automatedOn('practice-test');

test('the app opens signed in', async ({ page, problems }) => {   // problems exists: it comes from @fixtures
  await openAuthenticatedApp(page);
  expect(significant(problems.pageErrors), 'the page threw while booting').toEqual([]);
});
```

## Lỗi hay gặp

- **`import { test, expect } from '@playwright/test'`** trong spec framework → `problems` là `undefined`, dòng `problems.consoleErrors` ném *Cannot read properties of undefined*.
- **Import `test` từ hai nơi** trong cùng một file → hai đối tượng `test` khác nhau, hook của cái này không áp cho test của cái kia.
- **Import kiểu mà không có `type`**: `import { Locator } from '@playwright/test'` vẫn chạy, nhưng làm người đọc tưởng spec dùng `test` gốc. Viết `import type`.
- **Đường dẫn tương đối** `'../../kit/fixtures'` → gãy khi file đổi chỗ. Dùng alias.
