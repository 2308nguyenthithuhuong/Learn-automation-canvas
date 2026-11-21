---
id: higher-order-function
title: hàm trả về hàm: (...) => (x) => ... — "nhà máy" tạo hàm
cat: A
summary: Một hàm có thể trả về một hàm khác đã được cấu hình sẵn, ví dụ has('LATE') tạo ra điều kiện để hàm khác dùng sau.
related: closure, arrow-function, ts-function-type, array-filter, rest-parameter
---

## Là gì

Trong JavaScript, hàm là một **giá trị**: bạn có thể gán nó vào biến, truyền nó vào hàm khác (như với `.filter`), và **trả nó về** từ một hàm. Một hàm nhận hoặc trả về hàm khác gọi là **hàm bậc cao** (higher-order function).

Dạng hay gặp nhất: **"nhà máy" tạo hàm**. Bạn gọi nhà máy với một cấu hình, nó trả về một hàm **đã nhớ sẵn** cấu hình đó:

```ts
const inPlant = (plant: string) => (row: Row) => row.plant === plant;
rows.filter(inPlant('P100'));     // đọc gần như tiếng Anh: "lọc các hàng thuộc P100"
```

Trong các bộ test lớn, kiểu viết này rất phổ biến: `has('LATE', 'PEND-CONF')` **không kiểm tra ngay**, mà tạo ra một **điều kiện** (predicate) để một hàm khác dùng, ví dụ hàm "thử lại nhiều lần đến khi điều kiện đúng". Hàm bên trong nhớ được các tham số của hàm ngoài nhờ [closure](#/syntax/closure).

## Cú pháp

```ts
// dạng function
function nhàMáy(cấuHình: A): (x: X) => KếtQuả {
  return (x) => ...;
}

// dạng arrow, hai dấu => liên tiếp
const nhàMáy = (cấuHình: A) => (x: X): KếtQuả => ...;

const hàmĐãCấuHình = nhàMáy(giáTrị);   // một hàm
hàmĐãCấuHình(x);                         // gọi nó
nhàMáy(giáTrị)(x);                       // hoặc gọi liền
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
type Row = { id: string; plant: string };
const rows: Row[] = [
  { id: 'SO-1', plant: 'P100' },
  { id: 'SO-2', plant: 'P200' },
  { id: 'SO-3', plant: 'P100' },
];

const inPlant = (plant: string) => (row: Row) => row.plant === plant;

const isP100 = inPlant('P100');           // isP100 là một HÀM
console.log(typeof isP100);               // function
console.log(isP100(rows[0]));             // true
console.log(rows.filter(inPlant('P100')).map((r) => r.id));   // [ 'SO-1', 'SO-3' ]
console.log(rows.filter(inPlant('P200')).map((r) => r.id));   // [ 'SO-2' ]
```

Tạo điều kiện trên danh sách cảnh báo:

```ts try
type Alerts = string[];

const has = (...codes: string[]) => (alerts: Alerts) => codes.every((c) => alerts.includes(c));
const hasNone = (...codes: string[]) => (alerts: Alerts) => !codes.some((c) => alerts.includes(c));

const current = ['LATE', 'PEND-CONF'];
console.log(has('LATE')(current));                  // true
console.log(has('LATE', 'NO-STOCK')(current));      // false
console.log(hasNone('NO-STOCK')(current));          // true
```

Một hàm nhận điều kiện và dùng nó (mô phỏng "chờ đến khi đúng" bằng các lần đọc liên tiếp):

```ts try
type Check = (alerts: string[]) => boolean;

function firstReadingThatPasses(readings: string[][], check: Check): number {
  for (let i = 0; i < readings.length; i++) {
    if (check(readings[i])) return i;
  }
  return -1;
}

const has = (code: string): Check => (alerts) => alerts.includes(code);
const readings = [[], ['PEND-CONF'], ['PEND-CONF', 'LATE']];
console.log(firstReadingThatPasses(readings, has('LATE')));   // 2
```

## Lỗi hay gặp

- **Quên gọi lần hai**: `has('LATE')` chỉ là một hàm; nếu bạn viết `if (has('LATE'))` thì điều kiện **luôn đúng** (hàm là truthy). Phải gọi với dữ liệu: `has('LATE')(alerts)`, hoặc truyền nó cho hàm sẽ gọi nó.
- **Gọi quá sớm khi truyền**: `rows.filter(isP100(row))` sai; truyền **bản thân hàm**: `rows.filter(isP100)`.
- **Mất kiểu**: viết rõ kiểu trả về (ví dụ `: Check` hoặc `(row: Row) => boolean`) để TypeScript kiểm tra được hàm bên trong. Xem [kiểu hàm](#/syntax/ts-function-type).
- **Lồng quá nhiều tầng** `a => b => c => d`: khó đọc. Hai tầng là đủ trong hầu hết trường hợp.
