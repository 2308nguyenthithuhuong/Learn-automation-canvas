---
id: pw-browser-context
title: browser, context, page — browser.newPage(), browser.newContext()
cat: B
summary: Một browser chứa nhiều context (phiên riêng biệt, như cửa sổ ẩn danh), mỗi context chứa nhiều page (tab); browser.newPage/newContext tự tạo thêm khi fixture page không đủ.
related: pw-hooks, pw-fixtures, pw-storage-state, pw-add-init-script, pw-test
---

## Là gì

Playwright có ba tầng:

| Tầng | Giống như | Chứa gì |
|---|---|---|
| **browser** | chương trình trình duyệt đang chạy | nhiều context |
| **context** (BrowserContext) | một **cửa sổ ẩn danh**: cookie, localStorage, session riêng | nhiều page |
| **page** | một **tab** | trang web đang mở |

Mỗi test nhận sẵn một `context` **mới** và một `page` trong context đó, nên test này không thấy đăng nhập của test khác. Bạn chỉ cần tự tạo khi:

- trong `beforeAll` (không có fixture `page`): `browser.newPage()`;
- cần **hai người dùng cùng lúc** (ví dụ người duyệt và người tạo đơn): hai context;
- cần một context với tuỳ chọn riêng, ví dụ đã đăng nhập sẵn: `browser.newContext({ storageState })`.

Tự tạo thì **tự đóng** (`close()`), nếu không trình duyệt giữ tài nguyên tới hết worker.

## Cú pháp

```ts
const page = await browser.newPage();                      // context mới + 1 page (gói gọn)
await page.close();                                        // đóng luôn context ẩn của nó

const context = await browser.newContext({ storageState: file, viewport: { width: 1280, height: 720 } });
const page2 = await context.newPage();
await context.close();                                     // đóng mọi page của context

test('...', async ({ page, context, browser }) => { ... });  // fixture có sẵn
page.context()                                             // context chứa page này
```

## Ví dụ

```ts
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/');
  await page.getByLabel('Note').fill('Check plant A301 stock');
  await page.getByRole('button', { name: 'Add note' }).click();
  await page.close();
});
```

Hai người dùng trong một test:

```ts
test('a planner sees the order an admin created', async ({ browser }) => {
  const admin = await browser.newContext({ storageState: ADMIN_STATE });
  const planner = await browser.newContext({ storageState: PLANNER_STATE });
  try {
    const adminPage = await admin.newPage();
    const plannerPage = await planner.newPage();
    // ... admin tạo đơn, planner kiểm tra
  } finally {
    await admin.close();
    await planner.close();
  }
});
```

Khôi phục một session đã lưu vào context mới:

```ts
const context = await browser.newContext({ storageState: saved.storageState });
const page = await context.newPage();
await page.goto('/');
```

`baseURL` và các tuỳ chọn `use` của config **có** áp cho `browser.newContext()` khi chạy trong test runner, nên `page.goto('/')` vẫn chạy.

## Lỗi hay gặp

- **Quên `close()`** context/page tự tạo → rò tài nguyên, test sau chậm dần. Dùng `try/finally` (xem [try-catch-finally](#/syntax/try-catch-finally)).
- **Xin `page` trong `beforeAll`** → lỗi; dùng `browser.newPage()`.
- **Mở page mới bằng `context.newPage()` của fixture rồi nghĩ nó độc lập**: cùng context nghĩa là **chung** cookie/localStorage với `page`. Muốn tách biệt thì tạo context mới.
- **Truyền `storageState` cho `newPage` của một context có sẵn**: storageState là tuỳ chọn khi **tạo context**, không đổi được sau đó.
