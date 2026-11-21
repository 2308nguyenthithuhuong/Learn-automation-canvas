---
id: pw-storage-state
title: storageState — lưu và dùng lại phiên đăng nhập
cat: B
summary: context.storageState() chụp lại cookie và localStorage của context (lưu ra file nếu có path); test.use({ storageState }) hoặc browser.newContext({ storageState }) bắt đầu test với phiên đó — nhưng KHÔNG gồm sessionStorage.
related: pw-test-use, pw-browser-context, pw-describe, pw-config, pw-add-init-script, pw-browser-storage, pw-test-info
---

## Là gì

Đăng nhập trong **mọi** test vừa chậm vừa dễ hỏng. Cách làm chuẩn: đăng nhập **một lần**, **lưu** trạng thái trình duyệt ra file, rồi các test sau **bắt đầu** với trạng thái đó.

- `context.storageState()` trả về một object: `{ cookies: [...], origins: [{ origin, localStorage: [{ name, value }] }] }`.
- `context.storageState({ path })` cũng ghi object đó ra file JSON.
- `test.use({ storageState: file })` (xem [pw-test-use](#/syntax/pw-test-use)) hoặc `browser.newContext({ storageState })` tạo context **đã có sẵn** cookie và localStorage đó.

⚠️ **storageState chỉ lưu cookie và localStorage. Nó KHÔNG lưu sessionStorage.** Nhiều ứng dụng một trang (SPA) giữ token đăng nhập trong sessionStorage; khi đó file lưu ra "rỗng" và test sau bị đẩy về trang đăng nhập. Phải tự đọc sessionStorage bằng `page.evaluate` và đặt lại bằng `addInitScript` (xem [pw-add-init-script](#/syntax/pw-add-init-script)).

## Cú pháp

```ts
await context.storageState({ path: file });             // lưu ra file
const state = await context.storageState();             // lấy object, không ghi file

test.use({ storageState: file });                       // test trong phạm vi dùng phiên đó
const ctx = await browser.newContext({ storageState: file });   // hoặc truyền object state
```

```ts
// Config: project setup đăng nhập một lần, project khác dùng lại
projects: [
  { name: 'setup', testMatch: /auth\.setup\.ts/ },
  { name: 'e2e', dependencies: ['setup'], use: { storageState: '.auth/user.json' } },
],
```

## Ví dụ

Lưu phiên ra thư mục của test và kiểm tra nội dung:

```ts
test('sign in once and save the session to a file', async ({ page, context }) => {
  await page.goto('/');
  await signIn(page);
  await expect(page.locator('#profile-status')).toHaveText(/^Signed in as learner/);

  const file = test.info().outputPath('.auth', 'practice.json');
  await context.storageState({ path: file });
  await test.info().attach('storage state', { path: file, contentType: 'application/json' });
});
```

Dùng lại trong cùng file với `describe.serial` (thay cho project setup):

```ts
test.describe.serial('sign in once, reuse the session', () => {
  test('sign in and save the session', async ({ page, context }) => {
    await page.goto('/');
    await signIn(page);
    await context.storageState({ path: STATE_FILE });
  });

  test.describe('with the saved session', () => {
    test.use({ storageState: STATE_FILE });
    test('the workspace opens without the login form', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#usernameInput')).toHaveCount(0);
    });
  });
});
```

storageState **+ sessionStorage**: lưu cả hai, khôi phục cả hai:

```ts
// Lưu
const storageState = await context.storageState();
const sessionStorage = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));

// Khôi phục
const ctx = await browser.newContext({ storageState });
await ctx.addInitScript((entries) => {
  for (const [k, v] of Object.entries(entries)) window.sessionStorage.setItem(k, v);
}, sessionStorage);
```

Đọc file đã lưu là JavaScript thuần:

```ts try
const saved = {
  cookies: [],
  origins: [{ origin: 'http://localhost:4401', localStorage: [{ name: 'mini-ops.remember', value: 'learner' }] }],
};
const keys = saved.origins.flatMap((o) => o.localStorage.map((e) => e.name));
console.log(keys);                                      // ['mini-ops.remember']
const token = 'tok_abc';
console.log(JSON.stringify(saved).includes(token));     // false → token (in sessionStorage) was NOT saved
```

## Đọc log: bị đẩy về /login

Test dùng storageState mà vẫn thấy trang đăng nhập (`element(s) not found` cho phần tử của trang chính, ảnh chụp là form login):

1. In file đã lưu. `{"cookies":[],"origins":[]}` → app không dùng cookie/localStorage, token ở **sessionStorage**.
2. Kiểm tra token bằng `page.evaluate(() => sessionStorage.getItem('…'))` trước khi lưu.
3. Hoặc phiên **hết hạn**: file cũ từ lần chạy trước. Kiểm tra hạn (gọi một API có token, xem 401?) trước khi dùng lại.

## Lỗi hay gặp

- **Tin rằng storageState lưu "mọi thứ"**: không có sessionStorage, không có biến trong bộ nhớ của app.
- **`test.use({ storageState })` trỏ tới file chưa tồn tại** → lỗi "ENOENT" khi tạo context. File phải được tạo **trước** khi test dùng nó chạy.
- **Commit file `.auth/*.json` vào git**: nó chứa phiên đăng nhập thật. Thêm vào `.gitignore`.
- **Dùng lại file cũ đã hết hạn** → bị đẩy về login ngẫu nhiên. Kiểm tra còn hạn, nếu không thì đăng nhập lại và lưu mới.
- **Lưu storageState trước khi đăng nhập xong**: chờ một dấu hiệu đăng nhập thành công (`Signed in as …`) rồi mới lưu.
