---
id: ts-type-annotation
title: param: string / f(...): ReturnType / Type[] / { a: T } — chú thích kiểu
cat: A
summary: Ghi kiểu sau dấu hai chấm cho biến, tham số và giá trị trả về; Type[] là mảng, { a: T } là object, để TypeScript bắt lỗi trước khi chạy.
related: ts-interface, ts-type-alias, ts-any-unknown, function, tsc-errors, string-number-boolean
---

## Là gì

**TypeScript** là JavaScript **cộng thêm kiểu**. Bạn ghi chú "biến này là số", "hàm này nhận một chuỗi và trả về boolean", và **trình biên dịch** (`tsc`) kiểm tra mọi chỗ dùng **trước khi chạy**. Gõ sai tên thuộc tính, truyền chữ vào chỗ cần số, quên một trường hợp: lỗi hiện ngay trong trình soạn thảo thay vì làm test fail lúc 2 giờ sáng.

Kiểu chỉ tồn tại lúc **viết và biên dịch**. Khi chạy, mọi kiểu bị **xóa**, còn lại JavaScript thuần. (Vì vậy các ô "▶ Thử ngay" chạy được code TypeScript: chúng xóa kiểu rồi chạy, nhưng **không** báo lỗi kiểu.)

**Chú thích kiểu** (type annotation) viết sau **dấu hai chấm**:

| Ở đâu | Viết | Nghĩa |
|---|---|---|
| biến | `const qty: number = 5` | qty là số |
| tham số | `(id: string)` | id là chuỗi |
| kiểu trả về | `function f(): boolean` | f trả về boolean |
| mảng | `string[]` | mảng các chuỗi |
| object | `{ id: string; qty: number }` | object có đúng các thuộc tính đó |
| không trả gì | `(): void` | |

TypeScript **tự suy ra kiểu** (type inference) ở nhiều chỗ: `const qty = 5` đã là `number`, không cần ghi. Nhưng **tham số** của hàm thì phải ghi, và nên ghi kiểu trả về cho các hàm dùng chung.

## Cú pháp

```ts
const tên: Kiểu = giáTrị;
function tên(a: KiểuA, b: KiểuB): KiểuTrảVề { ... }
const f = (a: KiểuA): KiểuTrảVề => ...;

let ids: string[] = [];
let rows: { id: string; qty: number }[] = [];
let matrix: number[][] = [[1, 2], [3, 4]];
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
function lineLabel(id: string, quantity: number, urgent: boolean): string {
  return `${id} / ${quantity} pcs${urgent ? ' (urgent)' : ''}`;
}

console.log(lineLabel('SO-1', 12, true));
// lineLabel('SO-1', '12', true);   // tsc: Argument of type 'string' is not assignable to parameter of type 'number'
```

Mảng và object có kiểu:

```ts try
const ids: string[] = ['SO-1', 'SO-2'];
const rows: { id: string; quantity: number }[] = [
  { id: 'SO-1', quantity: 5 },
  { id: 'SO-2', quantity: 0 },
];

function total(lines: { quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

console.log(ids.length, total(rows));
// rows.push({ id: 'SO-3' });        // tsc: Property 'quantity' is missing
```

Suy luận kiểu: không cần ghi khi TypeScript tự biết:

```ts try
const count = 3;                         // number (suy ra)
const names = ['P100', 'P200'];          // string[]
const doubled = names.map((n) => n + n); // n là string, doubled là string[]
console.log(count, doubled);
```

## Lỗi hay gặp

- **Nhầm kiểu viết thường và viết hoa**: dùng `string`, `number`, `boolean` (chữ thường). `String`, `Number` là các đối tượng bao, gần như không bao giờ đúng.
- **Ghi kiểu sau `=`**: `const qty = number` là gán cho biến *giá trị* tên `number`. Kiểu đứng sau `:` và **trước** `=`.
- **Tham số không có kiểu**: bị ngầm hiểu là `any` (`TS7006: Parameter 'x' implicitly has an 'any' type`), mất kiểm tra. Luôn ghi kiểu tham số.
- **Nghĩ rằng kiểu kiểm tra dữ liệu lúc chạy**: không. Dữ liệu đọc từ API hay màn hình có thể khác kiểu bạn ghi; kiểu chỉ là "lời hứa". Khi dữ liệu đến từ bên ngoài, kiểm tra thật bằng [type guard](#/syntax/ts-type-guard).
- **Dùng `;` hay `,` trong kiểu object**: đều được (`{ a: string; b: number }`), nhưng trong **giá trị** object chỉ dùng `,`.
