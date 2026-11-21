---
id: kit-row-detail-value
title: rowDetailValue(page, label), rowDetailValues(page), expandRowDetailSections(page) — đọc trường trên details panel
cat: C
summary: rowDetailValues đọc mọi cặp nhãn → giá trị của panel trong một lượt (cả section đang thu gọn); rowDetailValue lấy một trường và fail kèm danh sách nhãn có thật; expandRowDetailSections mở hết section chỉ để chụp bằng chứng.
related: kit-details-panel, kit-open-details-tab, kit-open-grid-row, kit-panel-when, canvas-details-panel-only-dom, pw-locator-evaluate, pw-text-content, pw-is-visible, object-entries, ts-record
---

## Là gì

Phần **Details** của panel là các bảng nhỏ: mỗi hàng `<tr>` có một nhãn `<th>` (ví dụ `Active Stage`) và một giá trị `<td>` (ví dụ `In Transit`). Các trường chia vào các **section** dạng accordion: General Information, Quantities, **Supply**, **Prioritization** — hai section cuối **mặc định thu gọn** (`display:none`).

- **`rowDetailValues(page)`** — đọc **tất cả** cặp nhãn → giá trị thành một object (`Record<string, string>`, xem [Record](#/syntax/ts-record)).
- **`rowDetailValue(page, label)`** — một trường; không có nhãn đó thì fail và **liệt kê các nhãn panel thật sự có**.
- **`expandRowDetailSections(page)`** — bấm mở mọi section đang thu gọn. **Chỉ để ảnh bằng chứng** — đọc thì không cần mở.

Vì sao đọc được cả section thu gọn: phần tử `display:none` **không visible** (`toBeVisible` fail, `innerText` trả rỗng) nhưng **vẫn có trong DOM** — `textContent` vẫn đọc được chữ. Helper đọc bằng `textContent`.

## Cú pháp

```ts
import { expandRowDetailSections, rowDetailValue, rowDetailValues } from '@utils/grid';

rowDetailValues(page: Page): Promise<Record<string, string>>
rowDetailValue(page: Page, label: string): Promise<string>
expandRowDetailSections(page: Page): Promise<void>

const stage = await rowDetailValue(page, 'Active Stage');        // 'In Transit'
const all = await rowDetailValues(page);                          // { 'Sales Order Number': 'SO-10004', … }
```

## Bên trong — từng bước

`rowDetailValues`:

1. `panel = detailsPanel(page)`.
2. `expect(panel.locator('tr').first(), 'the details panel painted no fields').toBeAttached({ timeout: 15_000 })` — **attached** (có trong DOM), không phải visible: hàng đầu có thể nằm trong section thu gọn.
3. `panel.locator('tr').evaluateAll(rows => …)` ([evaluateAll](#/syntax/pw-locator-evaluate)) — chạy **một lần** trong trình duyệt cho mọi hàng: lấy `th` và `td` bằng `textContent`, `trim()`, gộp khoảng trắng `replace(/\s+/g, ' ')`, bỏ hàng không có nhãn.
4. `Object.fromEntries(pairs)` ([Object.entries](#/syntax/object-entries)) → object.

`rowDetailValue`:

1. `values = await rowDetailValues(page)`.
2. `label in values` → trả `values[label]` (có thể là `''` — trường có mà rỗng).
3. Không có → ném `no "<label>" field on the row details panel. It carries: <các nhãn>`.

`expandRowDetailSections`: tìm `.accordion-toggle[aria-expanded="false"]` trong panel, bấm từng cái **từ cuối lên** (mở cái trên làm dịch vị trí cái dưới), mỗi cú bấm `.catch(() => {})` — best-effort, không bao giờ làm test fail.

```ts try
// what evaluateAll builds, then Object.fromEntries
const rows = [
  ['Sales Order Number', ' SO-10004 '],
  ['Active Stage', 'In\n   Transit'],
  ['', 'a row without a label'],
  ['Linked Purchase Order', 'PO-20004'],   // in the collapsed "Supply" section — still read
];
const pairs = rows
  .map(([th, td]) => [th.trim().replace(/\s+/g, ' '), td.trim().replace(/\s+/g, ' ')])
  .filter(([label]) => label !== '');
const values: Record<string, string> = Object.fromEntries(pairs);
console.log(values);
const label = 'Customer';
console.log(label in values ? values[label] : `no "${label}" field. It carries: ${Object.keys(values).join(', ')}`);
```

## Ví dụ

```ts
await openGridRow(page, widget(page, 'SO'), 3);
expect(await rowDetailValue(page, 'Active Stage'), 'SO-10004 stage').toBe('In Transit');

await test.step('Step 1: supply and prioritization of SO-10004', async () => {
  // Collapsed sections are display:none, but their text is in the DOM: no need to open them to read.
  expect(await rowDetailValue(page, 'Linked Purchase Order'), 'SO-10004 should be linked').toMatch(/^PO-\d+$/);
  expect(await rowDetailValue(page, 'Prioritized Reason'), 'SO-10004 should have a reason').not.toBe('');
  await expandRowDetailSections(page);           // only so the screenshot shows what was read
  await attachStepShot(page, 1, 'all sections expanded');
});
```

Đọc nhiều trường cùng lúc (một lượt, nhất quán):

```ts
const values = await rowDetailValues(page);
expect(values['Active Stage']).toBe('Order Confirmed');
expect(values['Linked Purchase Order'], 'not linked yet').toBe('');
```

## Bẫy nó chặn giúp bạn

- **Section thu gọn**: đọc được mà không cần bấm mở (mỗi cú bấm thừa là một chỗ có thể fail).
- **Sai tên nhãn**: lỗi liệt kê nhãn thật — bạn thấy ngay `Customer Name` chứ không phải `Customer`.
- **Đọc từng trường bằng nhiều lần gọi** trong khi dữ liệu đang đổi: `rowDetailValues` chụp mọi trường trong **một** lần.

## Lỗi hay gặp

- **Panel đang ở tab Alerts**: `rowDetailValue` đọc **tab đang mở**; sau `readRowAlerts` / `stateWhen`, panel ở Alerts và không có trường nào → lỗi "It carries: (nothing)". Gọi `openDetailsTab(page, 'Details')` trước (xem [openDetailsTab](#/syntax/kit-open-details-tab)).
- **Dùng `innerText` / `toBeVisible` cho trường trong section thu gọn**: rỗng / fail. Dùng helper (`textContent`).
- **Nhầm "không có trường" với "trường rỗng"**: trường có mà rỗng trả `''`; trường không có thì **ném**. Đừng `catch` lỗi đó rồi coi như rỗng.
- **Mong giá trị mới mà không mở lại hàng**: panel không tự làm mới. Xem [panelWhen](#/syntax/kit-panel-when).
- **Gọi `expandRowDetailSections` để đọc**: không cần, và nó cố ý không bao giờ fail — không dùng nó làm bước kiểm tra.
