---
id: ts-record
title: Record<K, V> — kiểu "từ điển" khóa → giá trị
cat: A
summary: Kiểu TypeScript cho object mà mọi khóa có kiểu K và mọi giá trị có kiểu V, ví dụ Record<string, string> cho bảng tên cột → nội dung.
related: object-entries, ts-union-literal, ts-generics, map, keyof-typeof, ts-partial
---

## Là gì

Một số object được dùng như **từ điển** (dictionary): khóa không biết trước, nhưng mọi khóa đều cùng kiểu và mọi giá trị cùng kiểu. Ví dụ: một hàng chi tiết `{ 'Plant': 'P100', 'Status': 'Open', ... }`, hay bảng đếm cảnh báo `{ LATE: 2, 'PEND-CONF': 1 }`.

**`Record<K, V>`** là kiểu TypeScript cho đúng điều đó: "object có khóa kiểu `K`, giá trị kiểu `V`". Dấu `< >` nghĩa là kiểu này nhận **tham số kiểu** (xem [generics](#/syntax/ts-generics)).

Hai cách dùng:

| Viết | Nghĩa |
|---|---|
| `Record<string, string>` | khóa bất kỳ (chuỗi), giá trị là chuỗi |
| `Record<string, number>` | ví dụ bảng đếm |
| `Record<'P100' \| 'P200', number>` | **phải có đủ** đúng hai khóa P100 và P200 |
| `Record<Role, string>` | mỗi giá trị của enum/union `Role` phải có một mục |

Khi `K` là một [union literal](#/syntax/ts-union-literal), TypeScript **bắt buộc đủ khóa**: quên một nhà máy là báo lỗi ngay, rất hữu ích cho bảng cấu hình.

## Cú pháp

```ts
const tên: Record<KiểuKhóa, KiểuGiáTrị> = { ... };

type Plant = 'P100' | 'P200';
const labels: Record<Plant, string> = { P100: 'North', P200: 'South' };
```

## Ví dụ — sửa và bấm ▶ Thử ngay

(Kiểu bị xóa khi chạy trong trình duyệt; phần chạy được là JavaScript. Lỗi kiểu chỉ thấy khi biên dịch bằng `tsc`, xem chú thích.)

```ts try
const details: Record<string, string> = {};
details['Plant'] = 'P100';
details['Status'] = 'Open';
// details['Qty'] = 12;        // tsc: Type 'number' is not assignable to type 'string'

console.log(details);
console.log(Object.keys(details).length);   // 2
```

Bảng đếm:

```ts try
const alerts = ['LATE', 'PEND-CONF', 'LATE', 'NO-STOCK', 'LATE'];
const counts: Record<string, number> = {};
for (const code of alerts) {
  counts[code] = (counts[code] ?? 0) + 1;
}
console.log(counts);   // { LATE: 3, 'PEND-CONF': 1, 'NO-STOCK': 1 }
```

Khóa là union: buộc đủ mục:

```ts try
type Status = 'Open' | 'In Transit' | 'Delivered';

const badgeColor: Record<Status, string> = {
  Open: 'blue',
  'In Transit': 'orange',
  Delivered: 'green',
  // xóa thử một dòng ở trên → tsc: Property 'Delivered' is missing ...
};

function color(s: Status): string {
  return badgeColor[s];
}
console.log(color('In Transit'));
```

## So sánh với …

- **`interface` / `type { ... }`**: dùng khi các khóa **cố định và khác kiểu nhau** (`id: string; quantity: number`). `Record` dùng khi mọi giá trị **cùng kiểu**.
- **`Map<K, V>`**: một [Map](#/syntax/map) là cấu trúc dữ liệu lúc chạy với `.get/.set/.has`, khóa có thể là bất cứ kiểu gì. `Record` chỉ là kiểu cho một object thường; dễ chuyển sang JSON hơn.

## Lỗi hay gặp

- **Viết `Record(string, string)`** hoặc `Record[string, string]`: phải dùng ngoặc nhọn `Record<string, string>`.
- **Nghĩ rằng `Record<string, V>` đảm bảo khóa tồn tại**: `details['Qty']` có kiểu `string` nhưng lúc chạy có thể là `undefined`. Dùng `?? ''` hoặc kiểm tra trước.
- **Dùng `Record<string, any>`**: mất hết kiểm tra kiểu. Ghi rõ kiểu giá trị, hoặc `unknown` nếu thật sự không biết.
- **Quên một khóa** khi `K` là union: TypeScript báo thiếu thuộc tính. Đó là tính năng, không phải lỗi: thêm mục còn thiếu.
