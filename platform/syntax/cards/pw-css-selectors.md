---
id: pw-css-selectors
title: Bộ chọn CSS — #id, .class, [thuộc tính], :visible, >
cat: B
summary: Cú pháp mô tả phần tử theo id, class, thuộc tính và quan hệ cha con, dùng trong page.locator(); Playwright thêm :visible.
related: pw-locator, pw-to-have-count, pw-to-be-visible, pw-get-by-role, template-literal
---

## Là gì

Trang web là một cây các **phần tử** (element) HTML, ví dụ `<button id="Action_refresh" class="btn primary">`. Một **bộ chọn CSS** (CSS selector) là một chuỗi ngắn mô tả "phần tử nào": theo tên thẻ, theo `id`, theo `class`, theo thuộc tính, hoặc theo vị trí trong cây. Bạn đưa chuỗi đó vào [`page.locator(...)`](#/syntax/pw-locator).

## Cú pháp

| Bộ chọn | Nghĩa | Ví dụ khớp |
|---|---|---|
| `button` | thẻ `<button>` | mọi nút |
| `#usernameInput` | `id="usernameInput"` | đúng một phần tử |
| `.rule-entry` | có class `rule-entry` | |
| `tr.row` | thẻ `tr` **và** class `row` | |
| `[type="submit"]` | thuộc tính bằng | |
| `[id^="Action_"]` | id **bắt đầu** bằng `Action_` | `Action_refresh`, `Action_export` |
| `[id$="_button"]` | id **kết thúc** bằng | |
| `[id*="order"]` | id **chứa** | |
| `.panel td` | `td` nằm ở **bất kỳ đâu** bên trong `.panel` | (khoảng trắng = con cháu) |
| `#toast-container > *` | **con trực tiếp** bất kỳ của `#toast-container` | mỗi toast |
| `td:first-child` | `td` là con đầu tiên | cột đầu |
| `a, button` | cái này **hoặc** cái kia | |
| `button:visible` | (chỉ Playwright) chỉ phần tử **đang hiển thị** | |

## Ví dụ

Đếm các nút hành động **đang hiển thị** có id bắt đầu bằng `Action_` (một số bị ẩn trong menu đóng):

```ts
const actions = page.locator('[id^="Action_"]:visible');
await expect(actions).toHaveCount(2);
console.log(await actions.allInnerTexts());
```

Chờ không còn thông báo (toast) nào trên màn hình — `> *` là "mọi con trực tiếp":

```ts
await expect(page.locator('#toast-container > *')).toHaveCount(0);
```

Cột đầu của mọi dòng trong bảng:

```ts
const firstCells = page.locator('tbody tr td:first-child');
```

Bộ chọn chỉ là chuỗi, nên có thể ghép bằng code. Phần này chạy được:

```ts try
const prefix = 'Action_';
const selector = `[id^="${prefix}"]:visible`;
console.log(selector);   // [id^="Action_"]:visible

// Mô phỏng ^= / $= / *= trên vài id
const ids = ['Action_refresh', 'Action_export', 'Row_Action_x', 'refresh_button'];
console.log(ids.filter((id) => id.startsWith('Action_')));   // ^=
console.log(ids.filter((id) => id.endsWith('_button')));     // $=
console.log(ids.filter((id) => id.includes('Action')));      // *=
```

## :visible làm gì

CSS bình thường khớp **mọi** phần tử trong DOM, kể cả phần tử bị ẩn (`display: none`, menu đóng, tab không chọn). Playwright thêm `:visible` để chỉ giữ phần tử đang hiển thị. Không có `:visible`, `toHaveCount` sẽ đếm cả nút ẩn.

## Lỗi hay gặp

- **Quên dấu nháy trong thuộc tính**: `[id^=Action_]` chạy được với giá trị đơn giản, nhưng có ký tự đặc biệt là hỏng. Luôn viết `[id^="Action_"]`.
- **Nhầm khoảng trắng**: `tr.row` (một `tr` có class `row`) khác hẳn `tr .row` (phần tử class `row` nằm trong `tr`).
- **Dấu `#` hay `.` thiếu**: `page.locator('usernameInput')` tìm thẻ tên `usernameInput` → không có gì. Phải `'#usernameInput'`.
- **Nhầm `>` với khoảng trắng**: `#toast-container > *` chỉ đếm con trực tiếp (mỗi toast một); `#toast-container *` đếm cả mọi phần tử bên trong mỗi toast.
- **Đặt `:visible` sai chỗ**: `'.menu:visible button'` lọc menu, không lọc nút. Muốn lọc nút: `'.menu button:visible'`.
- **Lạm dụng CSS khi có vai trò rõ ràng**: nút, link, checkbox nên tìm bằng [getByRole](#/syntax/pw-get-by-role) — bền hơn khi giao diện đổi class.
