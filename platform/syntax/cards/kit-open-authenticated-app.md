---
id: kit-open-authenticated-app
title: openAuthenticatedApp(page, path?) — mở app đã đăng nhập VÀ đã xác thực
cat: C
summary: Mở app, đăng nhập nếu form đăng nhập hiện ra, rồi chờ tới khi khung app đã vẽ VÀ một lời gọi API mang bearer token đã thành công; tải lại một lần nếu app không khởi động.
related: kit-access-token, kit-api-get-send, kit-switch-role, pw-page-goto, pw-locator-or, pw-expect-poll, pw-wait-for-response, pw-page-on, try-catch-finally
---

## Là gì

Bước đầu tiên của hầu hết mọi spec framework: **vào app trong trạng thái đã đăng nhập, sẵn sàng dùng**. Nghe đơn giản, nhưng app thật có nhiều giai đoạn:

1. trình duyệt chưa đăng nhập bị đưa tới form đăng nhập hai bước (tên → mật khẩu);
2. sau đăng nhập, app đi qua một trang trung gian `/ops/auth-callback`;
3. khung app (thanh điều hướng `app-main-navigation`) vẽ ra;
4. app mới gọi `/api/profile` với **bearer token** (chuỗi chứng minh bạn đã đăng nhập, gửi trong header `Authorization`).

Bẫy lớn nhất: **"đã vẽ" không có nghĩa là "đã xác thực"**. Khung app hiện ra trước khi token sẵn sàng; nếu spec bấm hay gọi API ngay lúc đó thì nhận 401. `openAuthenticatedApp` chỉ trả về khi **có bằng chứng**: một response `/api/` thành công có mang header `authorization`.

## Cú pháp

```ts
import { openAuthenticatedApp } from '@utils/app';

openAuthenticatedApp(page: Page, path = '/', timeout = 30_000): Promise<void>

await openAuthenticatedApp(page);                        // the default dashboard
await openAuthenticatedApp(page, '/ops/admin/users');    // a deep link, signed in
```

## Bên trong — từng bước

1. **`watchAuthenticatedApi(page)`** — gắn `page.on('response', …)` ([page.on](#/syntax/pw-page-on)) **trước khi** điều hướng. Mỗi response có URL chứa `/api/` và `ok()` được hỏi `request().headerValue('authorization')`; có header → đặt cờ `seen = true`. Hàm trả về `() => seen`.
2. `await page.goto(path)` ([goto](#/syntax/pw-page-goto)).
3. Chờ **một trong hai**: form đăng nhập `#usernameInput` hoặc khung app — `expect(login.or(nav).first()).toBeVisible({ timeout })` ([or](#/syntax/pw-locator-or)). Không biết trước cái nào xuất hiện (phiên cũ còn hay không), nên chờ cả hai.
4. Nếu form đang hiện → **`signIn`**: điền `#usernameInput`, bấm `#submitUsernameButton`, điền `#passwordInput`, bấm nút `Login` (`getByRole('button', { name: 'Login', exact: true })`). Tài khoản lấy từ `CREDENTIALS` (`learner` / `practice@123`).
5. `expect(nav, 'the app shell never rendered').toBeVisible()`.
6. `expect.poll(authenticated, { message: 'no authenticated API call succeeded — the session is not valid' }).toBe(true)` ([expect.poll](#/syntax/pw-expect-poll)) — đây là cái cổng "đã xác thực".
7. `expect(page).not.toHaveURL(/auth-callback/)` — không còn kẹt ở bước trung gian.
8. Tất cả bước 2–7 là một hàm `attempt`. Nếu lần đầu ném lỗi → `console.warn('[app] the app did not boot … — reloading once')`, **cộng thêm `timeout` vào ngân sách test** (`test.info().setTimeout(...)`), rồi `attempt()` lần hai. Lần hai lỗi thì lỗi đó đi ra.

## Bản tự viết (bài luyện)

Khi tự viết, thay cờ của bước 1 bằng [waitForResponse](#/syntax/pw-wait-for-response) — vẫn phải **tạo lời chờ trước khi `goto`**:

```ts
async function openAuthenticatedApp(page: Page, path = '/'): Promise<void> {
  const attempt = async () => {
    const authenticated = page.waitForResponse(
      async (r) => r.url().includes('/api/') && r.ok() && !!(await r.request().headerValue('authorization')),
      { timeout: 30_000 },
    );
    authenticated.catch(() => {});   // a failed attempt must not leave an unhandled rejection
    await page.goto(path);
    const login = page.locator('#usernameInput');
    const nav = page.locator('app-main-navigation');
    await expect(login.or(nav).first(), 'neither the sign-in form nor the app shell appeared').toBeVisible({ timeout: 20_000 });
    if (await login.isVisible()) {
      await login.fill(CREDENTIALS.username);
      await page.locator('#submitUsernameButton').click();
      await page.locator('#passwordInput').fill(CREDENTIALS.password);
      await page.getByRole('button', { name: 'Login', exact: true }).click();
    }
    await expect(nav, 'the app shell never rendered').toBeVisible({ timeout: 20_000 });
    await authenticated;
    await expect(page, 'the app is stuck on its auth-callback step').not.toHaveURL(/auth-callback/, { timeout: 20_000 });
  };
  try { await attempt(); } catch (error) {
    console.warn(`[app] the app did not boot (${String(error).split('\n')[0]}) — reloading once`);
    await attempt();
  }
}
```

## Ví dụ

```ts
test('an API call right after opening the app is authenticated', async ({ page }) => {
  await openAuthenticatedApp(page);
  const response = await apiGet(page, 'profile');
  expect(response.status(), 'the profile call was not authenticated').toBe(200);
});

test('a deep link survives the sign-in', async ({ page }) => {
  await openAuthenticatedApp(page, '/ops/admin/users');
  await expect(page).toHaveURL(/\/ops\/admin\/users$/);
});
```

## Bẫy nó chặn giúp bạn

- **Rendered ≠ authenticated**: không trả về khi chỉ mới thấy khung app; chờ một API có token thành công.
- **Không biết có form đăng nhập hay không**: `login.or(nav)` xử lý cả phiên mới lẫn phiên còn sống.
- **Kẹt ở `/auth-callback`**: được phát hiện và báo đúng tên.
- **App thỉnh thoảng không khởi động**: một lần tải lại, có ghi log, có thêm ngân sách — thay vì đỏ ngẫu nhiên.

## Lỗi hay gặp

- **Gắn bộ nghe sau `goto`**: response `/api/profile` đã qua mất, cổng không bao giờ mở. Bộ nghe / `waitForResponse` phải được tạo **trước** `goto`.
- **Tự `page.goto('/')` rồi bấm ngay**: hay gặp 401 hoặc bấm vào trang đăng nhập. Dùng helper này cho bước mở app.
- **Gọi lại sau `switchRole`**: không cần — `switchRole` đã chờ app khởi động lại.
- **Kiểm tra đăng nhập bằng `toBeVisible` của một nút**: chỉ chứng minh "đã vẽ". Bằng chứng xác thực là một API có token đã thành công.
