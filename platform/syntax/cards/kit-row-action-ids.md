---
id: kit-row-action-ids
title: rowActionIds / blockedRowActionLabels — action nào role hiện tại được làm, action nào bị khoá
cat: C
summary: Mở menu action của hàng đầu và đọc id các nút #Action_<id> được phép (rowActionIds) hoặc nhãn các mục có ổ khoá (blockedRowActionLabels), rồi đóng menu — để kiểm tra quyền theo role.
related: kit-row-action-dialog, kit-open-row-context-actions, kit-switch-role, kit-role-enum, pw-locator-or, pw-locator-evaluate, string-methods, array-map
---

## Là gì

Cùng một đơn, mỗi **role** thấy một menu action khác: Super Role làm được `change_delivery_date`, Planner Role thấy nó **bị khoá** (một dòng chữ có biểu tượng 🔒, không có nút), Read Only Role có thể chỉ thấy tiêu đề "No available actions". Test phân quyền cần đọc **cả hai phía**: cái được phép và cái bị khoá.

- **`rowActionIds`** → id của các nút được phép, ví dụ `['Action_mark_prioritized', 'Action_add_comment']`.
- **`blockedRowActionLabels`** → nhãn các mục bị khoá, ví dụ `['Change requested date', 'Unlink purchase order']`.

## Cú pháp

```ts
import { rowActionIds, blockedRowActionLabels } from '@utils/grid';

const allowed: string[] = await rowActionIds(page, grid);            // ids WITHOUT '#'
const blocked: string[] = await blockedRowActionLabels(page, grid);  // labels, padlock removed
```

## Bên trong — từng bước

**`rowActionIds(page, scope)`**:
1. [`openRowContextActions(page, scope)`](#/syntax/kit-open-row-context-actions) — chuột phải hàng 0, "Show Actions".
2. `menu = page.locator('modal-container:has(.action-select)')`.
3. Chờ **một trong hai** hiển thị ([`or`](#/syntax/pw-locator-or)): một phần tử `[id^="Action_"]` (id **bắt đầu bằng** `Action_`) hoặc heading "No available actions". Không chờ → đọc lúc menu còn trống → `[]` sai.
4. `evaluateAll(nodes => nodes.map(n => n.id))` — lấy id thô.
5. Đóng menu (`button.close`), trả mảng.

**`blockedRowActionLabels(page, scope)`**: giống trên, nhưng chờ một nút action **hoặc** `.action-select__locked` **hoặc** heading rỗng; đọc `allInnerTexts()` của `.action-select__locked`, bỏ ký tự 🔒 và cắt khoảng trắng.

```ts try
const raw = ['🔒 Change requested date', ' 🔒Unlink purchase order '];
console.log(raw.map((t) => t.replace('🔒', '').trim()));   // [ 'Change requested date', 'Unlink purchase order' ]
const ids = ['Action_mark_prioritized', 'Action_add_comment'];
console.log(ids.includes('Action_change_delivery_date'));  // false — not allowed for this role
```

## Ví dụ

```ts
await switchRole(page, Role.Planner);
const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');
const allowed = await rowActionIds(page, grid);
const blocked = await blockedRowActionLabels(page, grid);
expect(allowed, 'Planner must not be offered change_delivery_date').not.toContain('Action_change_delivery_date');
expect(blocked, 'Planner should see Change requested date padlocked').toContain('Change requested date');
```

## Bẫy nó chặn giúp bạn

- **Đọc menu khi các mục chưa mount** → chờ "có nút, có ổ khoá, hoặc không có gì" trước khi đọc.
- **Menu để mở chặn bước sau** → helper tự đóng menu.
- **Mục bị khoá không có id** → hai helper riêng cho hai loại.

## Lỗi hay gặp

- **So sánh với `'#Action_…'`**: helper trả id **không có** dấu `#` (dấu `#` chỉ dùng trong CSS selector).
- **Kiểm tra quyền mà chưa chắc role đã đổi xong** → menu của role cũ. Dùng [switchRole](#/syntax/kit-switch-role) (chờ token mới) trước.
- **Chỉ kiểm tra "không có trong allowed"** → cũng đúng khi menu hỏng/trống. Kiểm tra thêm phía dương: nó **có** trong `blocked`, hoặc một action khác **có** trong `allowed`.
- **Kết luận cho mọi đơn** từ hàng 0: một số action phụ thuộc trạng thái đơn; thu hẹp tới đúng đơn trước.
