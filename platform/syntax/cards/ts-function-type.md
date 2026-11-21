---
id: ts-function-type
title: kiểu hàm: (alerts: Alert[]) => boolean — mô tả một hàm bằng kiểu
cat: A
summary: Kiểu TypeScript mô tả một hàm: nhận tham số kiểu gì, trả về kiểu gì; dùng cho tham số là hàm (predicate) và hàm trả về hàm.
related: higher-order-function, ts-type-annotation, ts-type-alias, arrow-function, array-filter
---

## Là gì

Khi một hàm **nhận một hàm khác** làm tham số (như hàm "chờ đến khi điều kiện đúng") hoặc **trả về một hàm** (như [nhà máy tạo hàm](#/syntax/higher-order-function)), TypeScript cần biết hình dạng của hàm đó. **Kiểu hàm** (function type) viết giống một arrow function nhưng **thay thân hàm bằng kiểu trả về**:

```ts
(alerts: Alert[]) => boolean
```

đọc là: "một hàm nhận một mảng `Alert` và trả về `boolean`".

Một hàm trả về `boolean` như vậy hay được gọi là **predicate** (hàm điều kiện): `(values) => boolean`.

Tên tham số trong kiểu hàm chỉ để **đọc cho dễ hiểu**; hàm thật được phép đặt tên tham số khác.

## Cú pháp

```ts
(thamSố: Kiểu) => KiểuTrảVề          // kiểu hàm
() => void                            // không tham số, không trả gì
(a: string, b: number) => string

type Predicate = (values: string[]) => boolean;    // đặt tên cho kiểu hàm
function waitFor(check: Predicate): void { ... }   // tham số là hàm
function has(code: string): Predicate { ... }      // trả về hàm
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
type Alert = { code: string; level: 'info' | 'error' };
type AlertCheck = (alerts: Alert[]) => boolean;

const hasError: AlertCheck = (alerts) => alerts.some((a) => a.level === 'error');
const isEmpty: AlertCheck = (list) => list.length === 0;   // tên tham số khác cũng được

const alerts: Alert[] = [{ code: 'LATE', level: 'error' }];
console.log(hasError(alerts), isEmpty(alerts));   // true false
```

Tham số là hàm:

```ts try
type Predicate = (values: string[]) => boolean;

function describe(values: string[], check: Predicate, label: string): string {
  return `${label}: ${check(values) ? 'yes' : 'no'}`;
}

const values = ['Open', 'Open', 'Closed'];
console.log(describe(values, (v) => v.includes('Closed'), 'any closed'));
console.log(describe(values, (v) => v.every((x) => x === 'Open'), 'all open'));
```

Hàm trả về hàm: kiểu trả về là một kiểu hàm:

```ts try
type Row = { plant: string };

function inPlant(plant: string): (row: Row) => boolean {
  return (row) => row.plant === plant;   // row tự có kiểu Row
}

const rows: Row[] = [{ plant: 'P100' }, { plant: 'P200' }];
console.log(rows.filter(inPlant('P200')));
```

## Lỗi hay gặp

- **Nhầm kiểu hàm với arrow function thật**: trong kiểu, sau `=>` là **một kiểu** (`boolean`), không phải code (`x > 0`).
- **Bỏ tên tham số trong kiểu**: `(string[]) => boolean` bị hiểu là "tham số tên `string` có kiểu `any`". Luôn viết `(values: string[]) => boolean`.
- **Dùng `Function` làm kiểu**: quá lỏng, không kiểm tra tham số/kết quả. Viết kiểu hàm cụ thể.
- **Quên kiểu `void`** cho hàm không trả gì: `(msg: string) => void`.
- **Kiểu hàm dài lặp đi lặp lại**: đặt tên bằng [`type`](#/syntax/ts-type-alias) (`type Predicate = ...`) để dùng lại.
