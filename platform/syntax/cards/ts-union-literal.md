---
id: ts-union-literal
title: union A | B | C và literal type 'equals' — chỉ được phép một trong vài giá trị
cat: A
summary: Literal type là kiểu chỉ có đúng một giá trị (ví dụ 'equals'); union A | B ghép nhiều kiểu: giá trị phải thuộc một trong số đó.
related: ts-narrowing, ts-type-alias, as-const, ts-enum, ts-record, ts-nullable
---

## Là gì

Kiểu `string` cho phép **mọi** chuỗi. Nhưng một trạng thái đơn hàng chỉ có thể là `'Open'`, `'In Transit'` hoặc `'Delivered'`; một toán tử lọc chỉ có thể là `'equals'` hoặc `'contains'`. Gõ nhầm `'Delivred'` vẫn là một `string` hợp lệ, và bug lọt qua.

- **Literal type** (kiểu chữ cố định): một kiểu chỉ có **đúng một** giá trị. Kiểu `'equals'` chỉ chấp nhận chuỗi `'equals'`.
- **Union type** (kiểu hợp) `A | B | C`: giá trị phải thuộc **một trong** các kiểu A, B, C. Dấu `|` đọc là "hoặc".

Ghép lại: `type Status = 'Open' | 'In Transit' | 'Delivered'`. Từ đây TypeScript:
- báo lỗi ngay khi bạn gõ `'Delivred'`;
- **gợi ý** các giá trị hợp lệ khi bạn gõ dấu nháy;
- kiểm tra bạn đã xử lý **đủ mọi trường hợp** trong `switch` (xem [thu hẹp kiểu](#/syntax/ts-narrowing)).

Union không chỉ dùng với chữ: `string | number`, `Order | undefined`, `string | string[]`.

## Cú pháp

```ts
type Operator = 'equals' | 'contains' | 'startsWith';
type Kind = 'SO' | 'PO';
type Id = string | number;
type MaybeRow = Row | undefined;

function filter(op: Operator, value: string) { ... }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
type Operator = 'equals' | 'contains' | 'startsWith';

function matches(cell: string, op: Operator, value: string): boolean {
  if (op === 'equals') return cell === value;
  if (op === 'contains') return cell.includes(value);
  return cell.startsWith(value);         // chỉ còn lại 'startsWith'
}

console.log(matches('SO-10001', 'equals', 'SO-10001'));   // true
console.log(matches('SO-10001', 'contains', '100'));      // true
console.log(matches('SO-10001', 'startsWith', 'PO'));     // false
// matches('SO-1', 'equal', 'x');   // tsc: '"equal"' is not assignable to type 'Operator'
```

Union của các kiểu khác nhau: xử lý từng trường hợp:

```ts try
function asList(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value];
}
console.log(asList('P100'));             // [ 'P100' ]
console.log(asList(['P100', 'P200']));   // [ 'P100', 'P200' ]
```

Union literal làm khóa của `Record`: buộc đủ mọi trường hợp:

```ts try
type Kind = 'SO' | 'PO';
const label: Record<Kind, string> = { SO: 'Sales order', PO: 'Purchase order' };

function orderNumber(run: string, index: number, kind: Kind): string {
  return `${run}${index}${kind}TST`;
}
console.log(orderNumber('K3M9Q2AB', 1, 'PO'), '=', label.PO);
```

## Lỗi hay gặp

- **Biến `let` bị "nới" thành `string`**: `let op = 'equals'` có kiểu `string`, truyền vào chỗ cần `Operator` sẽ lỗi. Ghi kiểu (`let op: Operator = 'equals'`), dùng `const`, hoặc [`as const`](#/syntax/as-const).
- **Mảng chuỗi bị nới**: `const ops = ['equals', 'contains']` là `string[]`. Dùng `as const` để giữ literal.
- **Dùng thuộc tính chỉ có ở một nhánh của union**: với `value: string | string[]`, `value.join(',')` lỗi vì chuỗi không có `join`. Kiểm tra trước (`Array.isArray`).
- **Nghĩ rằng union kiểm tra dữ liệu lúc chạy**: dữ liệu đọc từ màn hình vẫn có thể là `'Lost'`. Kiểu chỉ bảo vệ code của bạn; dữ liệu bên ngoài cần kiểm tra thật.
- **Union quá dài lặp lại khắp nơi**: đặt tên bằng `type`.
