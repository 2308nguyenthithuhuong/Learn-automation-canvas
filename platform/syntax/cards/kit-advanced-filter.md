---
id: kit-advanced-filter
title: openAdvancedFilter / addFilterRule / saveAdvancedFilter — điều khiển bộ lọc nâng cao từng bước
cat: C
summary: Các viên gạch để thao tác hộp Advanced Filter của một grid widget: mở hộp (có thử lại), xoá mọi rule, thêm một rule (property + operator + value) và lưu; kiểu FilterRule mô tả một rule.
related: kit-set-grid-filter, kit-add-grid-filter-rules, kit-narrow-to-row, pw-press-sequentially, pw-to-pass, pw-check, pw-to-be-enabled, ts-type-alias, ts-optional-property, conv-cleanup-finally
---

## Là gì

Mỗi grid widget có một nút phễu mở hộp **Advanced Filter**: một danh sách **rule** (quy tắc lọc), mỗi rule gồm *thuộc tính* (property, ví dụ `Material Number`), *toán tử* (operator, mặc định `Contains`) và *giá trị*. Grid Sales Order Items có sẵn rule `Material Number Contains 1020`.

Điều cần nhớ nhất: filter được **lưu trên server** và **dùng chung**. Bấm Save = đổi filter cho mọi người. Vì vậy mọi spec đổi filter phải trả lại filter cũ (xem [dọn dẹp trong finally](#/syntax/conv-cleanup-finally)).

Thẻ này mô tả các **viên gạch** cấp thấp; trong spec bạn thường dùng các helper ghép sẵn: [setGridFilter](#/syntax/kit-set-grid-filter), [addGridFilterRules](#/syntax/kit-add-grid-filter-rules), [narrowToRow](#/syntax/kit-narrow-to-row).

## Cú pháp

```ts
import { openAdvancedFilter, clearFilterRules, addFilterRule, saveAdvancedFilter, type FilterRule } from '@utils/grid';

type FilterRule = { property: string; value?: string | string[]; operator?: string };
//                                     array = OR (multi-select properties only)

await openAdvancedFilter(page, grid);
await clearFilterRules(page);
await addFilterRule(page, 'Active Stage', { value: ['Pending Confirmation', 'In Transit'] });
await addFilterRule(page, 'Sales Order Number', { operator: 'Equals', value: 'SO-10004' });
await saveAdvancedFilter(page);
```

## Bên trong — từng bước

**`openAdvancedFilter(page, scope)`** — trong [`toPass`](#/syntax/pw-to-pass) (20 s): click `.table-widget__header--filter--rule-builder`, rồi chờ chữ "Advanced Filter" (`exact: true`) hiện trong 2 s. Thử lại vì header **co giãn** (reflow) khi hàng đang tới và cú click đầu có thể trượt.

**`clearFilterRules(page)`** — khi còn nút thùng rác `button.rule-bin`, bấm cái đầu tiên; cuối cùng chờ `.rule-entry` còn 0.

**`addFilterRule(page, property, { value, operator })`**:
1. Đếm rule hiện có (`before`), click "Add Rule", chờ số rule thành `before + 1`; rule mới là `.rule-entry` thứ `before`.
2. Click ô property (`.property-selector__typeahead input`), gõ bằng [`pressSequentially(property, { delay: 30 })`](#/syntax/pw-press-sequentially) — typeahead chỉ phản ứng với phím thật.
3. Click gợi ý có nhãn khớp **chính xác** (`^\s*…\s*$`).
4. Có `operator` → mở `button.dropdown-toggle` đầu tiên của rule, chọn mục khớp chính xác.
5. Không có `value` → dừng (rule chưa đủ, Save sẽ bị khoá).
6. Vùng giá trị `.rule-entry__comparison`: nếu có checkbox (thuộc tính **chọn nhiều**) → [`check()`](#/syntax/pw-check) từng giá trị (`exact: true`); nếu không → ô văn bản, `fill(values[0])`. Truyền mảng nhiều phần tử cho ô văn bản → ném lỗi `"<property>" takes free text, so it cannot hold several values`.

**`saveAdvancedFilter(page)`** — [`expect(save).toBeEnabled()`](#/syntax/pw-to-be-enabled) với thông điệp *a rule is incomplete — Save is disabled*, click, chờ hộp đóng.

## Ví dụ

```ts
await openAdvancedFilter(page, grid);
await clearFilterRules(page);
await addFilterRule(page, 'Material Number', { value: '1020' });
await addFilterRule(page, 'Active Stage', { value: 'Pending Confirmation' });
await saveAdvancedFilter(page);
await waitForGridBody(grid);
```

Một mảng các `FilterRule` chỉ là dữ liệu — chạy được:

```ts try
type FilterRule = { property: string; value?: string | string[]; operator?: string };
const rules: FilterRule[] = [
  { property: 'Material Number', value: '1020' },
  { property: 'Active Stage', value: ['Pending Confirmation', 'In Transit'] },
];
for (const r of rules) {
  const kind = Array.isArray(r.value) ? `checkboxes (${r.value.length}, OR)` : 'free text';
  console.log(`${r.property} — ${r.operator ?? 'Contains'} — ${kind}`);
}
```

## Bẫy nó chặn giúp bạn

- **Typeahead bỏ qua `fill()`** → gõ từng phím.
- **Gợi ý gần giống** (`Material` vs `Material Number`) → chỉ click nhãn khớp chính xác.
- **Cú click đầu trượt khi header co giãn** → mở hộp có thử lại.
- **Save bị khoá vì rule thiếu giá trị** → thông điệp nói rõ nguyên nhân thay vì "timeout".

## Lỗi hay gặp

- **Lưu mà không có kế hoạch trả lại** — filter dùng chung bị đổi cho mọi test sau.
- **Quên `clearFilterRules`** trước khi thêm → rule mặc định `Material Number Contains 1020` vẫn còn và thu hẹp thêm kết quả.
- **Truyền giá trị mảng cho thuộc tính văn bản** → lỗi "takes free text".
- **Đóng hộp bằng Escape sau khi đã sửa** → thay đổi bị bỏ, không phải lưu.
