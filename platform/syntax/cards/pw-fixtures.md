---
id: pw-fixtures
title: base.extend + use() — tự tạo fixture cho test
cat: B
summary: test.extend (thường gọi base.extend) tạo một bản test mới có thêm fixture của riêng bạn; fixture chuẩn bị, gọi await use(giáTrị) để đưa cho test, rồi dọn dẹp.
related: pw-test, pw-hooks, pw-page-on, pw-browser-context, pw-add-init-script, async-await, ts-generics
---

## Là gì

**Fixture** là "đồ dùng chuẩn bị sẵn" mà test xin qua tham số: `async ({ page, problems }) => ...`. Playwright có sẵn `page`, `context`, `browser`, `request`. Bạn có thể **tự tạo** fixture mới (hoặc sửa fixture có sẵn) bằng `extend`.

Một fixture là một hàm async có ba phần:

1. **chuẩn bị** (setup): tạo giá trị, gắn listener, đăng nhập…
2. **`await use(giáTrị)`**: đưa giá trị cho test. Dòng này **chờ cho tới khi test chạy xong**.
3. **dọn dẹp** (teardown): code sau `use` chạy khi test đã xong, **kể cả khi test fail**.

Ưu điểm so với hook (xem [pw-hooks](#/syntax/pw-hooks)): fixture chỉ chạy khi test **xin** nó, dùng được ở nhiều file (đặt trong một file chung như `kit/fixtures.ts`), và phần dọn dẹp nằm ngay cạnh phần chuẩn bị.

## Cú pháp

```ts
import { test as base, expect } from '@playwright/test';

type MyFixtures = { tênFixture: KiểuGiáTrị };

export const test = base.extend<MyFixtures>({
  tênFixture: async ({ page }, use) => {   // có thể xin fixture khác: page, context…
    const value = ...;                      // 1. chuẩn bị
    await use(value);                       // 2. test chạy ở đây
    ...                                     // 3. dọn dẹp
  },
});

test('...', async ({ tênFixture }) => { ... });   // test xin fixture theo tên
```

`base.extend<{ name: Type }>` dùng [generics](#/syntax/ts-generics) để TypeScript biết kiểu của fixture mới.

**Ghi đè** fixture có sẵn: dùng đúng tên (`context`, `page`), xin chính nó làm tham số rồi `use` lại:

```ts
const test = base.extend({
  context: async ({ context }, use) => {
    // ... thêm gì đó vào context có sẵn
    await use(context);
  },
});
```

## Ví dụ

Fixture `problems` của practice kit: lắng nghe trang **ngay từ đầu** và gom mọi lỗi:

```ts
export type PageProblems = { consoleErrors: string[]; pageErrors: string[]; failedResponses: string[] };

export const test = base.extend<{ problems: PageProblems }>({
  problems: async ({ page }, use) => {
    const problems: PageProblems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    page.on('console', (msg) => { if (msg.type() === 'error') problems.consoleErrors.push(msg.text()); });
    page.on('pageerror', (err) => problems.pageErrors.push(err.message));
    page.on('response', (res) => { if (res.status() >= 400) problems.failedResponses.push(`${res.status()} ${res.url()}`); });
    await use(problems);
  },
});

test('the page logs no errors', async ({ page, problems }) => {
  await page.goto('/');
  expect(problems.pageErrors).toEqual([]);
});
```

Ghi đè `context` để mọi trang bỏ qua màn hình hướng dẫn (xem [pw-add-init-script](#/syntax/pw-add-init-script)):

```ts
import { test as base, expect } from '@fixtures';

const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => localStorage.setItem('mini-ops.tourSeen', '1'));
    await use(context);
  },
});
```

Thứ tự "chuẩn bị → use → dọn dẹp" thuần JavaScript, thử ở đây:

```ts try
async function withOrder(use: (id: string) => Promise<void>): Promise<void> {
  const id = 'SO-' + Math.floor(Math.random() * 90000 + 10000);
  console.log('setup: created', id);
  try {
    await use(id);                      // the "test" runs here
  } finally {
    console.log('teardown: deleted', id);
  }
}
await withOrder(async (id) => { console.log('test uses', id); });
```

## Lỗi hay gặp

- **Quên `await use(...)`** → test không bao giờ chạy, báo lỗi "fixture ... did not call use" hoặc treo tới timeout.
- **Gọi `use` hai lần** → lỗi. Một fixture gọi `use` đúng một lần.
- **Quên `await` trước `use`**: phần dọn dẹp chạy ngay, **trước** test.
- **Dùng `test` gốc thay vì `test` đã extend**: `import { test } from '@playwright/test'` không có fixture `problems` → lỗi "Test has unknown parameter problems". Import `test` từ file fixture của project.
- **Gắn listener trong test, sau `goto`**: lỡ các sự kiện lúc trang tải. Fixture chạy **trước** thân test, nên là nơi đúng để gắn listener.
- **Ghi đè `context` nhưng `use` một context khác** (tạo mới): `page` vẫn được tạo từ context bạn đưa ra, nhưng các tuỳ chọn trong config có thể mất. Thường chỉ cần sửa rồi `use(context)` cũ.
