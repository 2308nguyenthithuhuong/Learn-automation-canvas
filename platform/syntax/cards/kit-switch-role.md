---
id: kit-switch-role
title: switchRole(page, role) — đổi vai trò và chờ tới khi nó THẬT SỰ có hiệu lực
cat: C
summary: Chọn vai trò trong User settings, rồi chờ token mới, chờ app khởi động lại và chờ ô chọn hiển thị đúng vai trò; trả về vai trò trước đó để trả lại trong finally.
related: kit-role-enum, kit-current-role, kit-access-token, kit-restore-quietly, conv-cleanup-finally, pw-expect-poll, pw-filter, pw-wait-for-response
---

## Là gì

Đổi vai trò là thao tác người dùng làm qua **User settings** (góc trên bên phải): mở bảng cài đặt, ở dòng "Selected Role" bấm vào ô chọn, chọn vai trò mới. Phía sau, app:

1. **đổi nhãn ngay** (trông như đã xong),
2. gửi yêu cầu xin **token mới** cho vai trò đó (mất khoảng 800 ms),
3. **tải lại app** với token mới.

Nếu test tiếp tục ngay sau bước 1, nó vẫn đang chạy với **token cũ** — gọi API thấy dữ liệu của vai trò cũ, hoặc 401 vì token cũ vừa bị vô hiệu. **`switchRole`** chỉ trả về khi cả ba bước đã xong, và trả về **tên vai trò trước đó** để bạn trả lại sau.

## Cú pháp

```ts
import { Role, switchRole } from '@utils/role';

switchRole(page: Page, name: string): Promise<string>   // returns the previous role

const previous = await switchRole(page, Role.ReadOnly);
try {
  // ... the test, acting as Read Only Role ...
} finally {
  await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
}
```

## Bên trong — từng bước

1. `openSettingsPanel(page)` — bấm `.fixed-shell-section__user-settings .trigger`, chờ `.user-settings.open` (xem [currentRole](#/syntax/kit-current-role)).
2. Tìm dòng vai trò: `.user-settings.open .selection-row` lọc `hasText: 'Selected Role'` ([filter](#/syntax/pw-filter)); đọc `.selected-dropdown-item` → `previous`.
3. `previous === name` → đóng bảng, trả về luôn (không đổi gì).
4. Bấm ô chọn. Các lựa chọn `.dropdown-menu a` **mount muộn** (~300 ms), nên chờ đúng một lựa chọn khớp `new RegExp(\`^\\s*${name}\\s*$\`)` bằng `toHaveCount(1, { timeout: 5_000 })`. Không có → ném *Role "…" is not available. Offered: …* kèm danh sách thật.
5. `stale = await accessToken(page)` — nhớ token cũ.
6. Bấm lựa chọn.
7. [expect.poll](#/syntax/pw-expect-poll) tới khi `accessToken(page)` có giá trị **và khác** `stale` (mỗi lần đọc bọc `.catch(() => null)` vì trang đang tải lại).
8. Chờ `app-main-navigation` hiện lại (app đã khởi động lại).
9. Poll `currentRole(page)` tới khi bằng `name` — xác nhận từ chính giao diện.
10. Trả về `previous`.

Vì sao regex có neo `^…$`: `'Super Role'` không được khớp nhầm một vai trò tên `'Super Role Admin'`.

```ts try
const offered = ['Super Role', 'Read Only Role', 'Planner Role'];
const pick = (name: string) => offered.filter((o) => new RegExp(`^\\s*${name}\\s*$`).test(o));
console.log(pick('Planner Role'));    // ['Planner Role']
console.log(pick('Role'));            // [] — a partial name matches nothing
```

## Bản tự viết (bài luyện)

Ngoài việc chờ token mới, bản tự viết chờ thêm lời gọi `/api/profile` **mang token mới** — tạo lời chờ trước khi bấm:

```ts
const stale = await accessToken(page);
const rebooted = page.waitForResponse(
  async (r) => r.url().endsWith('/api/profile') && r.ok() && (await r.request().headerValue('authorization')) !== `Bearer ${stale}`,
  { timeout: 15_000 },
);
await option.click();
await expect.poll(async () => {
  const now = await accessToken(page).catch(() => null);
  return !!now && now !== stale;
}, { message: `switching to "${role}" never produced a new token`, timeout: 15_000 }).toBe(true);
await rebooted;
await expect(page.locator('app-main-navigation'), 'the app did not boot again after the switch').toBeVisible({ timeout: 15_000 });
```

## Ví dụ

```ts
test('a read-only user only gets the Sales Orders dashboard', async ({ page }) => {
  await openAuthenticatedApp(page);
  const previous = await switchRole(page, Role.ReadOnly);
  try {
    const names = ((await (await apiGet(page, 'ops/dashboards')).json()).value as { name: string }[]).map((d) => d.name);
    expect(names, 'the call right after the switch still acted as the previous role').toEqual(['Sales Orders']);
  } finally {
    await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
  }
});
```

## Bẫy nó chặn giúp bạn

- **Nhãn đổi trước, token đổi sau**: chờ token, không chờ nhãn.
- **App tải lại dưới chân test**: chờ app khởi động lại trước khi trả về.
- **Lựa chọn mount muộn**: chờ có, rồi mới bấm; không có thì báo danh sách thật.
- **Quên trả vai trò**: giá trị trả về `previous` làm cho việc trả lại trong `finally` dễ viết.

## Lỗi hay gặp

- **Chỉ kiểm tra nhãn**: `toHaveText('Read Only Role')` pass ngay ở bước 1, trong khi token vẫn là của vai trò cũ.
- **Không trả lại vai trò**: vai trò là trạng thái của tài khoản; test sau mở app với vai trò lạ. Luôn trả lại trong `finally` bằng [restoreQuietly](#/syntax/kit-restore-quietly).
- **Gọi trước khi mở app**: bảng User settings chưa có. `openAuthenticatedApp` trước.
- **`restoreQuietly(() => switchRole(page, previous), …)`** có thể bị TypeScript báo lỗi kiểu vì hàm trả `Promise<string>` chứ không phải `Promise<void>`; an toàn nhất là bọc trong `async () => { await …; }`.
