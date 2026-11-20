# A3-04 — Destructuring, cả trong tham số

**Destructuring** (tách cấu trúc) là cách viết ngắn để lấy nhiều giá trị ra khỏi object hoặc mảng cùng lúc, mỗi giá trị thành một biến riêng.

[A] **Object destructuring** — lấy property theo **tên**:

```ts
const order = { number: 'RUN7Q1SOTST', stage: 'Created', plant: 'P100' };
const { number, stage } = order;     // number = 'RUN7Q1SOTST', stage = 'Created'
const { owner = 'Unassigned' } = order as { owner?: string };   // giá trị mặc định khi không có
```

[A] **Array destructuring** — lấy phần tử theo **vị trí**:

```ts
const pair = ['Plant', 'P100'];
const [label, value] = pair;         // label = 'Plant', value = 'P100'
```

[A] **Destructuring ngay trong tham số** — rất hay gặp trong Playwright: `async ({ page }) => { ... }` chính là tách property `page` ra khỏi object mà Playwright truyền vào.

```ts
type Target = { dashboard: string; keyField?: string; order: string };

const openRow = ({ dashboard, keyField = 'Order Number', order }: Target) => {
  // dùng thẳng dashboard, keyField, order — không cần target.dashboard
};
```

[A] **Shorthand property** — khi tên biến trùng tên property: `{ label, value }` là viết tắt của `{ label: label, value: value }`.

## Đề bài

Trong `work.ts`:

1. `describeTarget(target)` trả về `<dashboard> / <keyField> = <order>`. Tách object ngay trong tham số; `keyField` mặc định là `'Order Number'`.

   | gọi | kết quả |
   |---|---|
   | `describeTarget({ dashboard: 'Open Orders', order: 'RUN7Q1SOTST' })` | `'Open Orders / Order Number = RUN7Q1SOTST'` |
   | `describeTarget({ dashboard: 'Shipments', keyField: 'Delivery', order: '80001' })` | `'Shipments / Delivery = 80001'` |

2. `pairToField(pair)` nhận một cặp `[label, value]` đọc từ details panel và trả về `{ label, value }`. Tách mảng ngay trong tham số, trả về bằng shorthand.

## Kiểm tra ẩn

- Các target khác, có và không có `keyField`.
- Các cặp label/value khác, kể cả value rỗng.
- Destructuring nằm trong danh sách tham số; không đọc `target.dashboard` hay `pair[0]`.
