---
id: kit-add-grid-filter-rules
title: addGridFilterRules / removeGridFilterRules — thêm rule vào filter dùng chung, rồi gỡ đúng những rule đã thêm
cat: C
summary: addGridFilterRules chỉ thêm những rule mà filter chưa có (theo property) và trả về danh sách property đã thực sự thêm; removeGridFilterRules gỡ đúng các property đó — cặp undo an toàn cho filter dùng chung.
related: kit-set-grid-filter, kit-advanced-filter, kit-narrow-to-row, conv-cleanup-finally, kit-restore-quietly, array-filter, array-includes, for-loop
---

## Là gì

[setGridFilter](#/syntax/kit-set-grid-filter) **thay** cả filter — mạnh nhưng thô: nó xoá cả những rule người khác (hoặc cấu hình mặc định) đang cần. Thường bạn chỉ muốn **thêm** một rule tạm (ví dụ `Sales Order Number = <đơn của tôi>`), làm việc, rồi **gỡ đúng rule đó**.

- **`addGridFilterRules`** thêm những rule **còn thiếu** và trả về **tên các property đã thêm**.
- **`removeGridFilterRules`** nhận đúng danh sách đó và gỡ chúng. Rule nào vốn có sẵn thì không bị đụng tới.

## Cú pháp

```ts
import { addGridFilterRules, removeGridFilterRules } from '@utils/grid';

const added: string[] = await addGridFilterRules(page, grid, rules: FilterRule[]);
await removeGridFilterRules(page, grid, added);      // the undo — no-op for []
```

## Bên trong — từng bước

**`addGridFilterRules(page, scope, rules)`**:
1. [`readFilterRules`](#/syntax/kit-set-grid-filter) → tên property đang có, viết thường.
2. `missing` = các rule có property **chưa** có (so sánh không phân biệt hoa thường).
3. Không thiếu gì → trả `[]` (không mở hộp, không lưu).
4. Mở Advanced Filter, `addFilterRule` cho từng rule thiếu, `saveAdvancedFilter`.
5. Trả `missing.map(r => r.property)`.

**`removeGridFilterRules(page, scope, properties)`**:
1. `properties` rỗng → không làm gì.
2. Mở Advanced Filter; duyệt các `.rule-entry` **từ cuối lên đầu** (xoá một hàng làm các chỉ số phía sau dịch đi — đi ngược thì chỉ số phía trước không đổi).
3. Hàng nào có property (đọc bằng `inputValue()`) nằm trong danh sách → bấm thùng rác `button.rule-bin`.
4. Lưu, rồi chờ skeleton biến mất (lỗi chờ bị nuốt bằng `.catch(() => {})`).

Vì sao đi ngược khi xoá — chạy được:

```ts try
const rules = ['Material Number', 'Sales Order Number', 'Customer', 'Sales Order Number'];
const wanted = ['sales order number'];
const kept = [...rules];
for (let i = kept.length - 1; i >= 0; i -= 1) {
  if (wanted.includes(kept[i].toLowerCase())) kept.splice(i, 1);   // later indexes move, earlier ones do not
}
console.log(kept);   // [ 'Material Number', 'Customer' ]
```

## Ví dụ

```ts
let added: string[] = [];
try {
  added = await addGridFilterRules(page, grid, [{ property: 'Sales Order Number', value: SO }]);
  await openFirstRow(page, grid);
  expect(await rowDetailValue(page, 'Sales Order Number'), 'the narrowed grid opened another order').toBe(SO);
} finally {
  await restoreQuietly(() => removeGridFilterRules(page, grid, added), `the ${SO} rule on the filter`);
}
```

## Bẫy nó chặn giúp bạn

- **Xoá mất rule mặc định** khi dọn dẹp → chỉ gỡ những gì test đã thêm.
- **Thêm trùng** một rule đã có → bỏ qua, và vì thế cũng không gỡ nó khi dọn.
- **Chỉ số dịch khi xoá** → duyệt ngược.

## Lỗi hay gặp

- **Gỡ bằng danh sách property bạn *định* thêm**, không phải danh sách trả về → nếu property đã có sẵn từ trước, bạn gỡ mất rule của người khác. Luôn dùng giá trị trả về.
- **Gán `added` bên trong `try` nhưng khai báo bên trong luôn** → `finally` không thấy biến. Khai báo `let added: string[] = []` **trước** `try`.
- **Hai rule cùng property khác giá trị**: helper so theo property, nên rule thứ hai bị coi là "đã có" và không được thêm.
