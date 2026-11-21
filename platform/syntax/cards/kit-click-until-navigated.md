---
id: kit-click-until-navigated
title: clickUntilNavigated — bấm link cho tới khi URL thật sự đổi
cat: C
summary: Bấm một link router và kiểm tra URL trong một khối toPass, lặp lại tới 15 s; chữa cú click đầu tiên bị nuốt ngay sau khi app khởi động.
related: pw-to-pass, pw-page-assertions, pw-click, kit-open-dashboard-grid, kit-dismiss-open-dialogs, canvas-retry-late-paint
---

## Là gì

Ngay sau khi app khởi động, router của app (phần mã quyết định trang nào hiện theo URL) có thể **chưa sẵn sàng**: link đã hiển thị, Playwright bấm được, nhưng không có gì xảy ra. Một `link.click()` rồi `expect(page).toHaveURL(...)` sẽ fail hú hoạ — lúc pass, lúc không.

**`clickUntilNavigated`** gộp "bấm + URL đã đổi" thành **một lần thử**, và thử lại cả cặp.

## Cú pháp

```ts
import { clickUntilNavigated } from '@utils/grid';

await clickUntilNavigated(page, link: Locator, url: RegExp);   // up to 15 s
```

## Bên trong — từng bước

1. [`expect(async () => { … }).toPass({ timeout: 15_000 })`](#/syntax/pw-to-pass).
2. Trong mỗi lần thử: `await link.click()`.
3. [`await expect(page).toHaveURL(url, { timeout: 2_000 })`](#/syntax/pw-page-assertions) — cho URL 2 s để đổi; không đổi → lần thử hỏng → bấm lại.

Chỉ có thế — nhưng thứ tự rất quan trọng: **hành động nằm trong khối thử lại**. Một `toHaveURL` dài một mình sẽ chỉ chờ một cú click đã bị nuốt.

## Ví dụ

```ts
await openAuthenticatedApp(page);
const admin = page.locator('app-main-navigation a[href$="/ops/admin/users"]');
await clickUntilNavigated(page, admin, /\/ops\/admin\/users/);
await expect(widget(page, 'Users'), 'the Users table did not render').toBeVisible();
```

## Bẫy nó chặn giúp bạn

- **Cú click đầu bị nuốt** sau boot → bấm lại tự động.
- **Kiểm tra bằng URL**, không bằng "đã click": một click "thành công" với Playwright chưa chắc làm app chuyển trang.

## Lỗi hay gặp

- **Regex quá rộng** (`/ops/`) → khớp ngay cả trang hiện tại, helper "thành công" mà không điều hướng. Viết regex chỉ khớp trang đích.
- **Dùng cho nút có tác dụng phụ** (Submit, Save): bấm lại = gửi hai lần. Chỉ dùng cho link điều hướng thuần.
- **Một modal che link** → mọi lần thử đều hỏng vì "intercepts pointer events". Gọi [dismissOpenDialogs](#/syntax/kit-dismiss-open-dialogs) trước.
