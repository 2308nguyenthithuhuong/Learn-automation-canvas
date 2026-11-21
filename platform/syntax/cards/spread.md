---
id: spread
title: { ...a, ...b } / [...list, x] — trải object hoặc mảng ra
cat: A
summary: Dấu ... "trải" các thuộc tính/phần tử vào một object hoặc mảng mới: sao chép, gộp, ghi đè giá trị mặc định.
related: rest-parameter, destructuring, object-literal, array-literal, ts-partial, map
---

## Là gì

Ba dấu chấm **`...`** đặt trước một object hoặc mảng (gọi là **spread**, "trải ra") lấy **toàn bộ nội dung** của nó và trải vào một object/mảng **mới** đang được tạo.

Hai việc tester làm hằng ngày với spread:

1. **Dữ liệu mặc định + ghi đè**: một đơn hàng thử có 15 trường mặc định; mỗi test chỉ muốn đổi 1–2 trường: `{ ...defaults, ...overrides }`. Thuộc tính viết **sau** thắng.
2. **Sao chép** để không làm hỏng bản gốc: `[...list]` trước khi `sort`, `{ ...order }` trước khi sửa.

Spread còn dùng để đổi một `Map`/`Set` thành mảng: `[...map.values()]`, `[...new Set(list)]`.

## Cú pháp

```ts
const objMới = { ...a, ...b };              // gộp; b ghi đè a khi trùng khóa
const objMới = { ...a, status: 'Closed' };  // sao chép và đổi một thuộc tính
const mảngMới = [...list, x];               // thêm x vào cuối (bản sao)
const mảngMới = [x, ...list];               // thêm vào đầu
const mảngMới = [...list1, ...list2];       // nối hai mảng
const mảng = [...map.values()];             // Map/Set → mảng
Math.max(...nums);                          // trải mảng thành các tham số
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Mặc định + ghi đè:

```ts try
const defaults = { plant: 'P100', quantity: 10, status: 'Open', urgent: false };

const order1 = { ...defaults };
const order2 = { ...defaults, quantity: 3 };
const order3 = { ...defaults, ...{ status: 'Closed', urgent: true } };

console.log(order1);
console.log(order2);   // quantity: 3, mọi thứ khác giữ mặc định
console.log(order3);
```

Thứ tự quyết định ai thắng:

```ts try
const defaults = { status: 'Open' };
const overrides = { status: 'Closed' };
console.log({ ...defaults, ...overrides }.status);   // Closed: viết sau thắng
console.log({ ...overrides, ...defaults }.status);   // Open
```

Mảng: thêm phần tử, nối mảng, sao chép:

```ts try
const base = ['LATE'];
const more = [...base, 'PEND-CONF'];
const all = [...more, ...['NO-STOCK', 'BLOCKED']];

console.log(base);   // [ 'LATE' ]  ← bản gốc không đổi
console.log(more);
console.log(all);
console.log(Math.max(...[3, 9, 4]));   // 9
```

Map và Set thành mảng:

```ts try
const unique = [...new Set(['P100', 'P200', 'P100'])];
console.log(unique);   // [ 'P100', 'P200' ]

const byId = new Map([['SO-1', 'Open'], ['SO-2', 'Closed']]);
console.log([...byId.keys()]);     // [ 'SO-1', 'SO-2' ]
console.log([...byId.values()]);   // [ 'Open', 'Closed' ]
```

## Lỗi hay gặp

- **Sai thứ tự**: `{ ...overrides, ...defaults }` làm giá trị mặc định đè mất giá trị bạn muốn đổi. Mặc định **trước**, ghi đè **sau**.
- **Spread chỉ sao chép "nông"** (shallow copy): object lồng bên trong vẫn là **cùng một** object. Sửa `copy.customer.name` cũng sửa bản gốc.

```ts try
const original = { id: 'SO-1', customer: { name: 'ACME' } };
const copy = { ...original };
copy.customer.name = 'CHANGED';
console.log(original.customer.name);   // CHANGED ← bản gốc bị ảnh hưởng
// Sao chép sâu: structuredClone(original)
```

- **Ghi đè bằng `undefined`**: `{ ...defaults, quantity: undefined }` đặt quantity thành `undefined`, không giữ mặc định.
- **Quên dấu `...`**: `[list, x]` tạo mảng **lồng** `[[...], x]`, không phải nối.
- **Nhầm spread với rest**: cùng dấu `...` nhưng spread *trải ra* (bên phải dấu `=`, trong lời gọi), còn [rest](#/syntax/rest-parameter) *gom lại* (trong tham số, bên trái dấu `=`).
