---
id: kit-find-seeded-order
title: findSeededOrder — chờ đơn vừa seed xuất hiện trên dashboard, thu hẹp tới nó và chứng minh đã mở đúng đơn
cat: C
summary: Lặp "vào dashboard (giữ filter) → narrowToRow theo khoá" trong toPass cho tới khi đơn có mặt (enrichment cần thời gian), rồi đọc khoá trên panel để chắc hàng đã mở đúng là đơn đó; trả về { grid, restore }.
related: kit-narrow-to-row, kit-open-dashboard-grid, kit-state-when, kit-publish-messages, kit-row-detail-value, pw-to-pass, kit-env-patience, conv-cleanup-finally
---

## Là gì

Sau [publishMessages](#/syntax/kit-publish-messages), đơn **chưa** có trên grid — nó xuất hiện sau khi enrichment chạy (vài giây, có khi lâu hơn). Bạn cần:

1. **chờ** cho tới khi đơn có mặt, nhưng
2. **không** chờ bằng cách đứng nhìn: grid có filter dùng chung, đơn mới có thể không lọt vào filter, và canvas không có chữ để tìm.

**`findSeededOrder`** lặp lại "vào grid → thu hẹp filter tới đơn này → mở hàng đầu" cho tới khi thành công, rồi **kiểm tra lại** rằng hàng đã mở đúng là đơn bạn seed.

## Cú pháp

```ts
import { findSeededOrder } from '@utils/orders';

const { grid, restore } = await findSeededOrder(page, {
  dashboard: string,      // 'Sales Orders'
  keyField: string,       // 'Sales Order Number' — a filter property AND a panel label
  value: string,          // the seeded order number
  timeout?: number,       // default 90_000, passed through patience()
});
// caller owns restore(): call it in finally
```

## Bên trong — từng bước

1. [`expect(async () => { … }).toPass({ timeout: patience(timeout), intervals: [3_000] })`](#/syntax/pw-to-pass):
   1. [`openDashboardGrid(page, 'keep', dashboard)`](#/syntax/kit-open-dashboard-grid) — vào lại dashboard (grid tải lại dữ liệu mới), không đụng filter.
   2. [`narrowToRow(page, dashboard, [{ property: keyField, value }])`](#/syntax/kit-narrow-to-row) — thêm rule, mở hàng đầu; đơn chưa có → nó tự gỡ rule và ném lỗi → `toPass` nghỉ 3 s rồi thử lại.
2. Chờ panel có dòng `tr` đầu tiên (10 s).
3. `opened = rowDetailValue(page, keyField)` ([rowDetailValue](#/syntax/kit-row-detail-value)).
4. `opened !== value` (rule `Contains` khớp cả đơn khác) → `restore()` rồi ném *the <dashboard> grid opened "<opened>" rather than the seeded <value>*.
5. Trả `{ grid, restore }`.

## Ví dụ

```ts
test('overdue alert', { tag: ['@case:6100', '@steps:1,2'] }, async ({ page, problems }) => {
  test.setTimeout(patience(90_000) + patience(60_000) + 30_000);
  await openAuthenticatedApp(page);
  const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO });
  try {
    const state = await stateWhen(page, grid, (s) => has('PEND-OVERDUE')(s.alerts), `${SO} has no PEND-OVERDUE yet`);
    expectAlert(state.alerts, 'PEND-OVERDUE', SO);
  } finally {
    await restoreQuietly(restore, `the Sales Orders filter narrowed to ${SO}`);
  }
  expect(significant(problems.consoleErrors), 'console errors').toEqual([]);
});
```

## Bẫy nó chặn giúp bạn

- **Đơn chưa tới** vì enrichment chậm → thử lại tới hết ngân sách, mỗi lần vào lại grid để có dữ liệu mới.
- **Rác trên filter dùng chung** ở mỗi lần thử hỏng → `narrowToRow` tự gỡ rule trước khi ném.
- **Mở nhầm đơn** khi rule `Contains` khớp nhiều hơn một → kiểm tra khoá trên panel.

## Lỗi hay gặp

- **Ngân sách test nhỏ hơn `timeout`** (mặc định 90 s) → test bị cắt khi helper vẫn đang chờ hợp lệ. Cộng `patience(90_000)` vào `test.setTimeout` ([ngân sách](#/syntax/conv-timeout-budget)).
- **`keyField` không vừa là property filter vừa là nhãn panel** → hoặc không lọc được, hoặc không đọc được khoá. `Sales Order Number` / `Purchase Order Number` đúng cả hai.
- **Quên gọi `restore`** — đặt trong `finally` với [restoreQuietly](#/syntax/kit-restore-quietly).
- **Seed hỏng nhưng log bị bỏ qua** → helper chờ 90 s một đơn không bao giờ tới. `publishMessages` ném lỗi sớm khi "produced nothing" — đừng nuốt lỗi đó.
