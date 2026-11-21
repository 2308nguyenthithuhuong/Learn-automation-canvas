---
id: conv-cleanup-finally
title: Quy ước — trả lại trạng thái dùng chung trong finally, bọc bằng restoreQuietly
cat: C
summary: Bộ lọc, cột, role… lưu trên server và dùng chung giữa mọi người; spec nào đổi chúng phải trả lại trong khối finally, bọc bằng restoreQuietly để lỗi dọn dẹp không che lỗi thật.
related: kit-restore-quietly, try-catch-finally, kit-narrow-to-row, kit-grid-columns, kit-switch-role, conv-failure-messages
---

## Là gì

Trong app luyện tập (và nhiều app thật), có những thứ **lưu trên server và dùng chung**: bộ lọc Advanced Filter của một widget, danh sách cột, … Một spec thêm rule lọc "Sales Order Number = X" rồi fail giữa chừng mà không gỡ rule → mọi người dùng (và mọi spec chạy sau) đều thấy một grid chỉ có một hàng. Lỗi lan sang những test không liên quan.

Quy ước có ba phần:

1. Đổi trạng thái dùng chung **ngay trước** `try`, và nhớ cách trả lại.
2. Trả lại trong **`finally`** ([try-catch-finally](#/syntax/try-catch-finally)): khối này chạy **cả khi test fail**.
3. Bọc việc trả lại bằng [**`restoreQuietly(fn, what)`**](#/syntax/kit-restore-quietly): nếu chính việc dọn dẹp cũng hỏng, nó chỉ ghi cảnh báo, để **lỗi gốc** (lý do test fail) vẫn là lỗi được báo cáo.

| Thứ bạn đổi | Cách trả lại |
|---|---|
| bộ lọc (`narrowToRow`, `findSeededOrder`) | `restore()` mà helper trả về |
| cột (`addGridColumn`) | `removeGridColumn` |
| role (`switchRole`) | `switchRole(page, previous)` |
| bộ lọc thay hẳn (`setGridFilter`) | `setGridFilter` với các rule đã đọc trước bằng `readFilterRules` |

## Cú pháp

```ts
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: SO }]);
try {
  // ... the steps of the test ...
} finally {
  await restoreQuietly(restore, `the Sales Order Items filter narrowed to ${SO}`);
}
```

## Ví dụ — vì sao phải "quietly"

```ts try
async function restoreQuietly(restore: () => Promise<void>, what: string) {
  try { await restore(); } catch (e) { console.log(`[cleanup] ${what} was not restored: ${String(e)}`); }
}

async function runTest(quiet: boolean) {
  try {
    throw new Error('SO-10004 should be In Transit, it is Order Confirmed');   // the REAL failure
  } finally {
    const restore = async () => { throw new Error('the filter dialog did not open'); };
    if (quiet) await restoreQuietly(restore, 'the grid filter');
    else await restore();          // a throw inside finally REPLACES the real error
  }
}

for (const quiet of [false, true]) {
  try { await runTest(quiet); } catch (e) { console.log(`quiet=${quiet} → reported:`, (e as Error).message); }
}
// quiet=false → reported: the filter dialog did not open      (the real cause is lost)
// quiet=true  → reported: SO-10004 should be In Transit, ...  (the real cause is kept)
```

Nhiều thứ để trả lại: mỗi thứ một `restoreQuietly`, theo thứ tự **ngược** với lúc đổi.

```ts
let columnAdded = false;
const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO });
try {
  await addGridColumn(page, grid, 'Linked Purchase Order');
  columnAdded = true;
  // ...
} finally {
  if (columnAdded) await restoreQuietly(() => removeGridColumn(page, grid, 'Linked Purchase Order'), 'the Linked Purchase Order column');
  await restoreQuietly(restore, `the filter narrowed to ${SO}`);
}
```

## Lỗi hay gặp

- **Dọn dẹp ở cuối test, ngoài `finally`** → test fail ở giữa thì dòng dọn dẹp không bao giờ chạy.
- **`await restore()` trần trong `finally`** → nếu nó ném lỗi, lỗi đó **thay thế** lỗi thật trong báo cáo.
- **Đổi trạng thái bên trong `try`** rồi luôn trả lại trong `finally` → nếu việc đổi chưa kịp xảy ra, việc "trả lại" có thể xoá thứ không phải của bạn. Dùng một cờ (`columnAdded`) hoặc đổi ngay trước `try`.
- **`what` mơ hồ** (`'cleanup'`) → cảnh báo không nói phải sửa tay cái gì. Viết rõ: "the Customer column on Sales Order Items".
- **Dùng `test.afterEach` để dọn** thứ chỉ một test đổi → khó đọc, dễ dọn nhầm. `finally` đặt ngay cạnh chỗ đổi.
