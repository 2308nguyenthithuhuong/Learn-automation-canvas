---
id: kit-restore-quietly
title: restoreQuietly(restore, what) — dọn dẹp mà không che mất lỗi thật
cat: C
summary: Chạy một việc dọn dẹp (trả lại bộ lọc, cột, vai trò…); nếu việc dọn dẹp lỗi thì chỉ ghi cảnh báo, để lỗi gốc đã đưa test vào finally vẫn là lỗi được báo.
related: conv-cleanup-finally, try-catch-finally, kit-narrow-to-row, kit-switch-role, kit-grid-columns, arrow-function
---

## Là gì

Nhiều test phải **thay đổi trạng thái dùng chung** trên server (bộ lọc của grid, layout cột, vai trò của tài khoản) rồi **trả lại** ở cuối, trong khối `finally` (luôn chạy, kể cả khi test fail — xem [try/catch/finally](#/syntax/try-catch-finally)).

Vấn đề: nếu chính việc dọn dẹp trong `finally` **ném lỗi**, lỗi đó **thay thế** lỗi gốc. Báo cáo sẽ nói "không đóng được hộp thoại" trong khi nguyên nhân thật là "giá trị sai ở step 2". Người phân loại lỗi đi nhầm hướng.

**`restoreQuietly(restore, what)`** chạy `restore()` trong một `try/catch` riêng: thành công thì im lặng; lỗi thì chỉ `console.warn('[cleanup] <what> was not restored — put it back by hand: …')` và **không ném**. Lỗi gốc (nếu có) đi tiếp ra ngoài nguyên vẹn.

## Cú pháp

```ts
import { restoreQuietly } from '@fixtures';

restoreQuietly(restore: () => Promise<void>, what: string): Promise<void>

try {
  // change shared state, then test
} finally {
  await restoreQuietly(() => restore(), 'the Sales Order Items filter');
}
```

- `restore`: một **hàm** (thường là arrow function `() => ...`), KHÔNG phải kết quả của việc gọi hàm.
- `what`: mô tả thứ cần trả lại, xuất hiện trong cảnh báo để người đọc log biết phải sửa tay cái gì.

## Bên trong — từng bước

```ts
export async function restoreQuietly(restore: () => Promise<void>, what: string): Promise<void> {
  try {
    await restore();                                   // 1. run the cleanup
  } catch (error) {                                    // 2. it failed:
    console.warn(`[cleanup] ${what} was not restored — put it back by hand: ${String(error)}`);
  }                                                    // 3. never rethrow
}
```

Không có Playwright nào bên trong: chỉ là [try/catch](#/syntax/try-catch-finally) của JavaScript. Thử xem lỗi nào tới được test:

```ts try
async function restoreQuietly(restore: () => Promise<void>, what: string) {
  try { await restore(); } catch (error) { console.log(`[cleanup] ${what} was not restored: ${String(error)}`); }
}

async function theTest() {
  try {
    throw new Error('Active Stage was "Open", expected "In Transit"');   // the real failure
  } finally {
    await restoreQuietly(async () => { throw new Error('dialog did not close'); }, 'the grid filter');
  }
}

try { await theTest(); } catch (e) { console.log('reported:', (e as Error).message); }
// reported: Active Stage was "Open", expected "In Transit"   ← the real cause survives
```

## Ví dụ

```ts
const previous = await switchRole(page, Role.ReadOnly);
try {
  await test.step('Step 1: the default dashboard is Sales Orders', async () => {
    await expect(dashboardPicker(page).locator('button.dropdown-toggle')).toHaveText('Sales Orders');
  });
} finally {
  await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
}
```

Với bộ lọc dùng chung:

```ts
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10004' }]);
try {
  expect(await rowDetailValue(page, 'Active Stage'), 'SO-10004 stage').toBe('In Transit');
} finally {
  await restoreQuietly(restore, 'the Sales Order Items filter narrowed to SO-10004');
}
```

## Bẫy nó chặn giúp bạn

- **Lỗi dọn dẹp đè lỗi gốc**: báo cáo luôn nêu nguyên nhân thật.
- **Dọn dẹp hỏng làm đỏ một test đã pass**: kiểm tra đúng, chỉ việc trả lại thất bại → test vẫn xanh, log có dòng `[cleanup]` để xử lý tay.

## Lỗi hay gặp

- **Truyền kết quả thay vì hàm**: `restoreQuietly(switchRole(page, previous), …)` → việc dọn dẹp chạy **ngay lập tức** (trước cả test) và lỗi của nó không được bắt. Phải là `() => switchRole(page, previous)`.
- **Hàm trả về giá trị khác `void`**: `switchRole` trả về `Promise<string>` → TypeScript có thể phàn nàn với kiểu `() => Promise<void>`. Bọc: `async () => { await switchRole(page, previous); }`.
- **Dùng nó cho assertion**: `restoreQuietly` nuốt lỗi — đừng bỏ một `expect` vào trong, assertion sai sẽ không bao giờ làm test đỏ.
- **Quên `await`**: test có thể kết thúc trong lúc dọn dẹp còn đang chạy. Luôn `await restoreQuietly(...)`.
- **`what` mơ hồ** (`'cleanup'`): người đọc log không biết sửa gì. Nêu cụ thể: `'the Customer column of Sales Order Items'`.
