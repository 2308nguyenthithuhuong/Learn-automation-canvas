---
id: template-literal
title: `...${x}...` — chuỗi mẫu, chèn biến vào chữ
cat: A
summary: Chuỗi viết trong dấu backtick cho phép chèn giá trị bằng ${...} và viết nhiều dòng.
related: string-number-boolean, string-methods, console-log
---

## Là gì

Rất thường xuyên bạn cần **ghép** chữ với giá trị: thông báo lỗi `"Order SO-1 has 3 alerts"`, một mã đơn `"RUN1SOTST"`, một bộ chọn phần tử… **Template literal** (chuỗi mẫu) là một chuỗi viết giữa hai dấu **backtick** `` ` `` (phím nằm dưới phím Esc, cùng phím với dấu ~). Bên trong, mọi thứ đặt trong `${ ... }` được **tính ra** và chèn vào chuỗi.

So với cách cộng chuỗi bằng `+`, cách này dễ đọc hơn nhiều và ít quên dấu cách.

## Cú pháp

```ts
`chữ cố định ${biểuThức} chữ cố định`
`dòng 1
dòng 2`                          // viết được nhiều dòng
```

Bên trong `${ }` đặt được **bất kỳ biểu thức** nào: biến, phép tính, lời gọi hàm, toán tử ba ngôi.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';
const count = 3;

const a = 'Order ' + orderId + ' has ' + count + ' alerts';   // cách cũ
const b = `Order ${orderId} has ${count} alerts`;             // template literal

console.log(a);
console.log(b);
console.log(a === b);   // true
```

Biểu thức bên trong `${ }`:

```ts try
const price = 25;
const quantity = 4;
const alerts = ['LATE', 'PEND-CONF'];

console.log(`Total: ${price * quantity} EUR`);
console.log(`Alerts: ${alerts.join(', ')}`);
console.log(`${alerts.length} ${alerts.length === 1 ? 'alert' : 'alerts'}`);
```

Ghép mã đơn theo quy ước (tiền tố lần chạy + số thứ tự + loại + đuôi):

```ts try
const RUN = 'K3M9Q2AB';
function orderNumber(index: number, kind: 'SO' | 'PO'): string {
  return `${RUN}${index}${kind}TST`;
}
console.log(orderNumber(1, 'SO'));   // K3M9Q2AB1SOTST
console.log(orderNumber(2, 'PO'));   // K3M9Q2AB2POTST
```

Thông báo lỗi nhiều dòng:

```ts try
const expected = 12;
const actual = 10;
const message = `Quantity mismatch
  expected: ${expected}
  actual:   ${actual}`;
console.log(message);
```

## Lỗi hay gặp

- **Dùng nháy đơn/kép thay vì backtick**: `'Order ${orderId}'` in ra nguyên văn chữ `${orderId}`. Chỉ backtick mới chèn được.
- **Quên dấu `$`**: `` `Order {orderId}` `` in ra `{orderId}`.
- **Chèn một object**: `` `${order}` `` ra `[object Object]`. Chèn thuộc tính (`${order.id}`) hoặc `${JSON.stringify(order)}`.
- **Chèn `undefined`**: `` `Plant: ${row.plant}` `` khi không có plant in ra `Plant: undefined`. Thêm giá trị dự phòng: `${row.plant ?? '-'}`.
- **Muốn có dấu backtick bên trong chuỗi**: viết `` \` `` (có dấu gạch ngược phía trước).
