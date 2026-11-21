---
id: kit-set-grid-filter
title: setGridFilter / readFilterRules / describeFilterRule — thay, đọc và mô tả filter của grid
cat: C
summary: setGridFilter thay toàn bộ filter dùng chung bằng đúng các rule bạn đưa; readFilterRules đọc filter đang lưu mà không đổi gì (để trả lại sau); describeFilterRule biến một rule thành câu dễ đọc cho thông điệp lỗi.
related: kit-advanced-filter, kit-add-grid-filter-rules, kit-restore-quietly, conv-cleanup-finally, conv-failure-messages, pw-locator-evaluate, pw-keyboard, array-map, split-join
---

## Là gì

Ba helper quanh filter dùng chung của một widget:

- **`setGridFilter`** — "filter phải là **đúng** những rule này": xoá hết, thêm từng rule, lưu.
- **`readFilterRules`** — chụp lại filter **đang lưu** mà không đổi gì. Bạn gọi nó **trước** khi đổi filter, để `finally` có thể đặt lại y như cũ.
- **`describeFilterRule`** — `{ property: 'Material Number', value: '1020' }` → `"Material Number Contains 1020"`, dùng trong thông điệp lỗi.

## Cú pháp

```ts
import { setGridFilter, readFilterRules, describeFilterRule, type FilterRule } from '@utils/grid';

await setGridFilter(page, grid, rules: FilterRule[]);          // REPLACES the shared filter
const saved: FilterRule[] = await readFilterRules(page, grid);  // read-only
const text: string = describeFilterRule(rule);                  // 'Active Stage Contains In Transit'
```

## Bên trong — từng bước

**`setGridFilter(page, scope, rules)`**:
1. [`openAdvancedFilter`](#/syntax/kit-advanced-filter).
2. `clearFilterRules` — xoá mọi rule.
3. `addFilterRule` cho từng rule theo thứ tự.
4. `saveAdvancedFilter` — lưu lên server.

**`readFilterRules(page, scope)`**:
1. Mở Advanced Filter.
2. [`page.locator('.rule-entry').evaluateAll(...)`](#/syntax/pw-locator-evaluate) — đọc trong trang, với mỗi rule: property (giá trị ô typeahead), operator (chữ của `button.dropdown-toggle`), value = các checkbox đang tick (lấy chữ của phần tử cha) **hoặc** chữ trong ô văn bản.
3. [`page.keyboard.press('Escape')`](#/syntax/pw-keyboard) — đóng **không lưu** (an toàn vì không gõ gì), chờ hộp biến mất.
4. Trả mảng `FilterRule[]`.

**`describeFilterRule(rule)`** — nối `property`, `operator ?? 'Contains'`, value (mảng thì nối bằng `, `), bỏ phần rỗng.

```ts try
type FilterRule = { property: string; value?: string | string[]; operator?: string };
function describeFilterRule(rule: FilterRule): string {
  const value = Array.isArray(rule.value) ? rule.value.join(', ') : rule.value;
  return [rule.property, rule.operator ?? 'Contains', value].filter(Boolean).join(' ');
}
console.log(describeFilterRule({ property: 'Material Number', value: '1020' }));
console.log(describeFilterRule({ property: 'Active Stage', value: ['Pending Confirmation', 'In Transit'] }));
console.log(describeFilterRule({ property: 'Sales Order Number', operator: 'Equals', value: 'SO-10004' }));
const rules: FilterRule[] = [{ property: 'Material Number', value: '1020' }, { property: 'Customer', value: 'Northwind' }];
console.log(`no row matches ${rules.map(describeFilterRule).join(' AND ')}`);
```

## Ví dụ — đổi filter rồi trả lại y như cũ

```ts
const original = await readFilterRules(page, grid);          // snapshot BEFORE changing anything
try {
  await setGridFilter(page, grid, [{ property: 'Active Stage', value: 'Pending Confirmation' }]);
  await waitForGridBody(grid);
  expect(await totalRowCount(page, grid), 'Pending Confirmation orders').toBeGreaterThan(0);
} finally {
  await restoreQuietly(
    () => setGridFilter(page, grid, original),
    `the Sales Order Items filter (${original.map(describeFilterRule).join(' AND ')})`,
  );
}
```

## Bẫy nó chặn giúp bạn

- **Rule cũ còn sót** khi "thêm" filter → `setGridFilter` luôn xoá sạch trước.
- **Đọc filter mà vô tình lưu** → `readFilterRules` đóng bằng Escape (bỏ thay đổi).
- **Thông điệp lỗi khó hiểu** → `describeFilterRule` viết rule như người đọc.

## Lỗi hay gặp

- **Gọi `readFilterRules` SAU khi đã đổi** → bạn "trả lại" chính filter của mình. Chụp trước, ngay đầu test.
- **Dùng `setGridFilter` khi chỉ muốn thêm một rule** → mất rule của người khác (rule mặc định). Muốn thêm/bớt mà giữ phần còn lại: [addGridFilterRules / removeGridFilterRules](#/syntax/kit-add-grid-filter-rules).
- **Restore không bọc `restoreQuietly`** → nếu restore hỏng, lỗi của nó che mất lỗi thật của test.
- **Không chờ grid sau khi lưu** → đọc dữ liệu của filter cũ.
