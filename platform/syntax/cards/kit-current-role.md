---
id: kit-current-role
title: currentRole(page), openSettingsPanel / closeSettingsPanel — đọc vai trò đang dùng
cat: C
summary: currentRole mở bảng User settings, đọc ô "Selected Role" rồi đóng bảng; openSettingsPanel và closeSettingsPanel mở/đóng bảng đó một cách an toàn (không làm gì nếu nó đã ở trạng thái mong muốn).
related: kit-switch-role, kit-role-enum, pw-filter, pw-count, pw-to-have-count, pw-text-content
---

## Là gì

Vai trò hiện tại chỉ hiện trong **bảng User settings** (mở bằng nút ở góc trên bên phải). Bảng này có nhiều dòng (`Selected Role`, `Time Zone`…), mỗi dòng là `.selection-row`.

- **`openSettingsPanel(page)`** — mở bảng nếu nó đang đóng.
- **`closeSettingsPanel(page)`** — đóng bảng nếu nó đang mở.
- **`currentRole(page)`** — mở, đọc chữ của ô chọn trong dòng "Selected Role", đóng lại, trả về chuỗi (ví dụ `'Super Role'`).

Nút mở/đóng là **cùng một nút** (bấm lần nữa là đóng). Vì thế bấm "mù" hai lần có thể để bảng ở trạng thái ngược với ý bạn. Hai helper mở/đóng **kiểm tra trước** rồi mới bấm.

## Cú pháp

```ts
import { closeSettingsPanel, currentRole, openSettingsPanel } from '@utils/role';

openSettingsPanel(page: Page): Promise<void>
closeSettingsPanel(page: Page): Promise<void>
currentRole(page: Page): Promise<string>

expect(await currentRole(page), 'the session is not acting as a planner').toBe(Role.Planner);
```

## Bên trong — từng bước

`openSettingsPanel`:

1. `if (await page.locator('.user-settings.open').count()) return;` — đã mở thì thôi ([count](#/syntax/pw-count)).
2. Bấm `.fixed-shell-section__user-settings .trigger`.
3. `await expect(page.locator('.user-settings.open')).toBeVisible()`.

`closeSettingsPanel`: ngược lại — đã đóng thì thôi; bấm nút; `expect(...).toHaveCount(0)` ([toHaveCount](#/syntax/pw-to-have-count)).

`currentRole`:

1. `openSettingsPanel(page)`.
2. Dòng: `.user-settings.open .selection-row` lọc `hasText: 'Selected Role'` ([filter](#/syntax/pw-filter)) → `.selected-dropdown-item` → `innerText()` → `.trim()`.
3. `closeSettingsPanel(page)` — để bảng không che các nút khác.
4. Trả về chuỗi.

## Ví dụ

```ts
const role = await currentRole(page);
console.log(`acting as ${role}`);
expect(role, 'the session is not acting as a planner').toBe(Role.Planner);
```

Đọc một dòng khác của bảng (bài dọn dẹp):

```ts
const settingsRow = (page: Page, label: string) =>
  page.locator('.user-settings.open .selection-row').filter({ hasText: label });

await openSettingsPanel(page);
await expect(settingsRow(page, 'Time Zone'), 'the user should work in CET').toContainText('CET');
await closeSettingsPanel(page);
```

Chờ vai trò đổi xong (cách `switchRole` dùng nó):

```ts
await expect.poll(() => currentRole(page), { message: 'the session did not settle on Planner Role', timeout: 15_000 }).toBe(Role.Planner);
```

## Bẫy nó chặn giúp bạn

- **Nút bật/tắt cùng một chỗ**: mở khi đã mở = đóng mất. Helper kiểm tra trạng thái trước.
- **Bảng mở che giao diện**: `currentRole` luôn đóng lại sau khi đọc.

## Lỗi hay gặp

- **Đọc `.selected-dropdown-item` mà không giới hạn trong dòng "Selected Role"**: bảng có nhiều ô chọn (múi giờ…) → strict mode báo nhiều phần tử, hoặc đọc nhầm ô. Luôn `filter({ hasText: 'Selected Role' })`.
- **So sánh không `trim()`**: chữ đọc từ DOM có thể kèm khoảng trắng.
- **Dùng `currentRole` để chứng minh đổi vai trò xong**: nhãn đổi trước token. Đó là lý do `switchRole` chờ token mới **trước**, rồi mới hỏi `currentRole`.
