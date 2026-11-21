---
id: kit-access-token
title: accessToken(page) — bearer token hiện tại của phiên
cat: C
summary: Đọc bearer token mà app giữ trong sessionStorage (khoá mini-ops.token); ném lỗi rõ ràng nếu app chưa đăng nhập.
related: kit-api-get-send, kit-switch-role, kit-open-authenticated-app, pw-evaluate, pw-browser-storage
---

## Là gì

Sau khi đăng nhập, app nhận một **bearer token** — một chuỗi dài chứng minh "người này đã đăng nhập, đang đóng vai trò X". App cất nó trong **sessionStorage** (kho lưu trữ của trình duyệt cho riêng một tab, xem [browser storage](#/syntax/pw-browser-storage)) dưới khoá `mini-ops.token`, và gửi kèm mọi lời gọi API trong header `Authorization: Bearer <token>`.

**`accessToken(page)`** đọc chuỗi đó ra cho test. Bạn cần nó khi:

- tự gọi API của app từ test (`apiGet` / `apiSend` dùng nó bên trong);
- chứng minh một việc đổi vai trò **thật sự** cấp token mới (token cũ ≠ token mới).

## Cú pháp

```ts
import { accessToken } from '@utils/app';

accessToken(page: Page): Promise<string>

const token = await accessToken(page);   // 'eyJ…' — throws when not signed in
```

## Bên trong — từng bước

1. `page.evaluate(() => window.sessionStorage.getItem('mini-ops.token'))` — chạy một hàm **bên trong trình duyệt** và mang kết quả về test ([evaluate](#/syntax/pw-evaluate)). Test (Node) không đọc trực tiếp được sessionStorage của trang.
2. `getItem` trả `null` khi chưa có token → `throw new Error('No access token in sessionStorage — the app is not signed in.')`.
3. Trả về chuỗi token.

## Ví dụ

So sánh token trước và sau khi đổi vai trò (phần lõi của `switchRole`):

```ts
const stale = await accessToken(page);
await option.click();                            // pick the new role
await expect.poll(async () => {
  const now = await accessToken(page).catch(() => null);   // the page reloads under us
  return !!now && now !== stale;
}, { message: 'switching role never produced a new token', timeout: 15_000 }).toBe(true);
```

Tự gọi API với token:

```ts
const response = await page.request.get(`${apiBaseUrl}profile`, {
  headers: { Authorization: `Bearer ${await accessToken(page)}` },
});
```

## Bẫy nó chặn giúp bạn

- **Gọi API khi chưa đăng nhập**: thay vì một 401 khó hiểu, bạn nhận câu "the app is not signed in".
- **Token cũ sau khi đổi vai trò**: server vô hiệu hoá token cũ ngay khi cấp token mới. Luôn đọc lại `accessToken` ngay trước lời gọi, đừng giữ trong biến từ đầu test.

## Lỗi hay gặp

- **Gọi trước `openAuthenticatedApp`** → lỗi "not signed in". Mở app trước.
- **Lưu token một lần ở đầu test rồi dùng mãi**: sau `switchRole` token đó trả về 401. Đọc lại mỗi lần (như `apiGet` đã làm).
- **Gọi trong lúc trang đang tải lại** (ngay sau khi đổi vai trò): `evaluate` có thể ném lỗi "Execution context was destroyed". Trong vòng poll, bọc bằng `.catch(() => null)`.
- **In token ra log/báo cáo**: token là bí mật đăng nhập. Chỉ so sánh, đừng in.
