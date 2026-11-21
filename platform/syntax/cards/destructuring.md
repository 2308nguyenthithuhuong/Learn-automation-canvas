---
id: destructuring
title: const { a, b } = obj / const [x, y] = list — tách giá trị ra biến
cat: A
summary: Lấy nhiều thuộc tính của object hoặc nhiều phần tử của mảng ra thành biến riêng trong một dòng, có thể kèm giá trị mặc định.
related: object-literal, array-literal, spread, rest-parameter, default-parameter
---

## Là gì

**Destructuring** ("phân rã") là cách viết tắt để **lấy giá trị ra** khỏi object hoặc mảng và đặt vào các biến, thay vì viết từng dòng:

```ts
const id = order.id;
const plant = order.plant;
// ↓ tương đương
const { id, plant } = order;
```

Bạn sẽ gặp nó rất nhiều, đặc biệt trong Playwright: `async ({ page }) => { ... }` chính là destructuring tham số: "từ object được truyền vào, lấy ra thuộc tính `page`".

## Cú pháp

```ts
// Object: theo TÊN thuộc tính
const { a, b } = obj;
const { a: tênKhác } = obj;          // đổi tên biến
const { a = 'mặc định' } = obj;      // giá trị mặc định khi a là undefined
const { a, ...phầnCònLại } = obj;    // gom phần còn lại (xem rest)

// Mảng: theo VỊ TRÍ
const [x, y] = list;                 // phần tử 0 và 1
const [, second] = list;             // bỏ qua phần tử 0
const [first, ...others] = list;

// Trong tham số hàm
function f({ a, b = 10 }: { a: string; b?: number }) { ... }
const g = ({ a, b = 10 }: Options) => ...;
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Object:

```ts try
const order = { id: 'SO-1', plant: 'P100', quantity: 12 };

const { id, plant } = order;
console.log(id, plant);               // SO-1 P100

const { quantity: qty } = order;      // đổi tên thành qty
console.log(qty);                     // 12

const { status = 'Open' } = order as { status?: string };   // không có → mặc định
console.log(status);                  // Open
```

Mảng, ví dụ tách kết quả của `split`:

```ts try
const [orderId, status] = 'SO-7;Closed'.split(';');
console.log(orderId, status);   // SO-7 Closed

const [first, ...rest] = ['LATE', 'PEND-CONF', 'NO-STOCK'];
console.log(first);   // LATE
console.log(rest);    // [ 'PEND-CONF', 'NO-STOCK' ]

// đổi chỗ hai biến
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);    // 2 1
```

Trong tham số hàm, với giá trị mặc định: cách viết "tùy chọn" rất phổ biến:

```ts try
type WaitOptions = { timeout?: number; retries?: number };

function describeWait({ timeout = 5000, retries = 3 }: WaitOptions = {}): string {
  return `timeout=${timeout} retries=${retries}`;
}

console.log(describeWait());                   // timeout=5000 retries=3
console.log(describeWait({ retries: 1 }));     // timeout=5000 retries=1
console.log(describeWait({ timeout: 100 }));   // timeout=100 retries=3
```

Kết hợp với `Object.entries` trong vòng lặp:

```ts try
const stock = { P100: 5, P200: 0 };
for (const [plant, qty] of Object.entries(stock)) {
  console.log(`${plant}: ${qty}`);
}
```

## Lỗi hay gặp

- **Sai tên thuộc tính**: `const { plnt } = order` cho `plnt = undefined` (JavaScript không báo lỗi; TypeScript báo `Property 'plnt' does not exist`).
- **Nhầm ngoặc**: object dùng `{ }` (theo tên), mảng dùng `[ ]` (theo vị trí).
- **Destructure `undefined`**: `const { a } = undefined` → lỗi `Cannot destructure property 'a' of 'undefined'`. Với tham số tùy chọn, thêm `= {}` như ví dụ trên.
- **Nhầm cú pháp đổi tên với kiểu**: `const { quantity: number } = order` **không** khai báo kiểu, mà tạo biến tên `number`! Kiểu viết sau cả cụm: `const { quantity }: { quantity: number } = order`.
- **Gán lại vào biến có sẵn bằng object destructuring** cần ngoặc tròn: `({ a, b } = obj);`.
