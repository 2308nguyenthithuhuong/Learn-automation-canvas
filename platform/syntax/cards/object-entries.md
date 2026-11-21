---
id: object-entries
title: Object.entries / fromEntries / keys / values — duyệt và dựng object
cat: A
summary: Đổi object thành danh sách cặp [khóa, giá trị] (entries), danh sách khóa (keys), giá trị (values), và dựng lại object từ các cặp (fromEntries).
related: object-literal, ts-record, destructuring, array-map, map, ts-enum
---

## Là gì

Một object như `{ P100: 5, P200: 0 }` không duyệt trực tiếp bằng `for...of` được, và không có `.map` hay `.filter`. Bốn hàm của `Object` giải quyết việc đó bằng cách đổi qua lại giữa object và **mảng**:

| Hàm | Cho ra | Ví dụ với `{ P100: 5, P200: 0 }` |
|---|---|---|
| `Object.keys(obj)` | mảng **khóa** | `['P100', 'P200']` |
| `Object.values(obj)` | mảng **giá trị** | `[5, 0]` |
| `Object.entries(obj)` | mảng **cặp** `[khóa, giá trị]` | `[['P100', 5], ['P200', 0]]` |
| `Object.fromEntries(cặp)` | **object** dựng từ các cặp (ngược của entries) | `{ P100: 5, P200: 0 }` |

Công thức hay dùng: **entries → map/filter → fromEntries**, để biến đổi một object theo từng thuộc tính. Trong test, bạn dùng chúng để: đọc mọi cột của một hàng chi tiết, dựng object `{ tênCột: giáTrị }` từ danh sách nhãn/giá trị đọc trên màn hình, so sánh hai object theo từng khóa.

## Cú pháp

```ts
Object.keys(obj)                       // string[]
Object.values(obj)                     // giá trị[]
Object.entries(obj)                    // [string, giá trị][]
Object.fromEntries([['a', 1], ['b', 2]])   // { a: 1, b: 2 }

for (const [key, value] of Object.entries(obj)) { ... }
const mới = Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, f(v)]));
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const stock = { P100: 5, P200: 0, P300: 12 };

console.log(Object.keys(stock));      // [ 'P100', 'P200', 'P300' ]
console.log(Object.values(stock));    // [ 5, 0, 12 ]
console.log(Object.entries(stock));   // [ [ 'P100', 5 ], ... ]

for (const [plant, qty] of Object.entries(stock)) {
  console.log(`${plant}: ${qty}`);
}
```

Dựng object từ các cặp nhãn/giá trị đọc được trên màn hình:

```ts try
const pairs = [
  { label: 'Plant', value: 'P100' },
  { label: 'Status', value: 'Open' },
];
const details = Object.fromEntries(pairs.map((p) => [p.label, p.value]));
console.log(details);            // { Plant: 'P100', Status: 'Open' }
console.log(details['Status']);  // Open
```

Biến đổi object: giữ lại các nhà máy còn hàng, nhân đôi số lượng:

```ts try
const stock = { P100: 5, P200: 0, P300: 12 };
const doubledInStock = Object.fromEntries(
  Object.entries(stock)
    .filter(([, qty]) => qty > 0)
    .map(([plant, qty]) => [plant, qty * 2]),
);
console.log(doubledInStock);   // { P100: 10, P300: 24 }
```

So sánh hai object theo từng khóa và liệt kê chỗ khác:

```ts try
const expected: Record<string, string> = { Plant: 'P100', Status: 'Open', Qty: '12' };
const actual: Record<string, string> = { Plant: 'P100', Status: 'Closed', Qty: '12' };

const diffs = Object.keys(expected)
  .filter((k) => expected[k] !== actual[k])
  .map((k) => `${k}: expected "${expected[k]}", got "${actual[k]}"`);
console.log(diffs);
```

## Lỗi hay gặp

- **Gọi như phương thức của object**: `stock.keys()` hay `stock.entries()` → lỗi. Đúng là `Object.keys(stock)`.
- **Mong khóa là số**: khóa của object luôn là **chuỗi**: `Object.keys({ 1: 'a' })` là `['1']`.
- **`fromEntries` với dữ liệu không phải cặp**: mỗi phần tử phải là mảng hai phần tử `[khóa, giá trị]`. `map((p) => p.label)` (thiếu giá trị) cho object sai.
- **Trùng khóa** trong `fromEntries`: cặp sau ghi đè cặp trước; không có cảnh báo.
- **TypeScript: `Object.keys` trả về `string[]`**, không phải các khóa cụ thể. Khi cần kiểu chính xác, xem [keyof](#/syntax/keyof-typeof).
