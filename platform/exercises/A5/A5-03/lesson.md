# A5-03 — Union và literal type: `FilterRule[] | 'keep' | 'clear'`

[A] **Literal type** — một kiểu chỉ có **đúng một giá trị**: kiểu `'equals'` chỉ nhận chuỗi `'equals'`.

[A] **Union `A | B`** — "hoặc A, hoặc B". Ghép literal bằng union, ta được một danh sách giá trị hợp lệ, và TypeScript bắt lỗi gõ sai ngay lúc biên dịch:

```ts
type Operator = 'equals' | 'contains';
const op: Operator = 'equal';   // error: '"equal"' is not assignable to type 'Operator'
```

Union cũng có thể trộn các kiểu khác nhau. Trong các bộ test thật, hàm mở bảng hay có tham số kiểu này: "truyền một danh sách quy tắc mới, **hoặc** chữ `'keep'` để giữ nguyên bộ lọc hiện tại":

```ts
function open(rules: FilterRule[] | 'keep') { ... }
```

Bên trong hàm, phải **thu hẹp kiểu** (narrowing) trước khi dùng: sau `if (rules === 'keep') return ...;`, TypeScript biết phần còn lại chắc chắn là `FilterRule[]`. Với nhiều nhánh, `switch` rất gọn:

```ts
switch (rule.operator) {
  case 'equals':   return ...;
  case 'contains': return ...;
}
```

Nếu `switch` đã xử lý **mọi** giá trị của union, TypeScript biết hàm luôn `return` — không cần nhánh mặc định.

## Đề bài

Trong `work.ts`:

1. `type Operator` = `'equals' | 'contains' | 'starts with'`; dùng nó cho `FilterRule.operator`.
2. `type RuleChange` = `FilterRule[] | 'keep' | 'clear'`.
3. `nextRules(current, change)`: `'keep'` → giữ nguyên `current`; `'clear'` → `[]`; một mảng → dùng mảng đó.
4. `matches(rule, cell)`: giá trị ô `cell` có thỏa quy tắc không (`equals`: bằng hệt; `contains`: chứa; `starts with`: bắt đầu bằng). Phân biệt hoa thường.

## Kiểm tra ẩn

- Cả ba nhánh của `RuleChange` và cả ba toán tử, với dữ liệu khác ví dụ.
- Trình biên dịch phải từ chối `'equal'`, `'kep'`, hay một chuỗi bất kỳ làm `RuleChange`.
- Không dùng `any`, không ép kiểu bằng `as`.
