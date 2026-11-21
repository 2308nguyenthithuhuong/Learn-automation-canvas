---
id: closure
title: closure — hàm "nhớ" biến của nơi nó được tạo ra
cat: A
summary: Hàm bên trong vẫn đọc và sửa được các biến của hàm bao ngoài, kể cả sau khi hàm ngoài đã chạy xong; mỗi lần gọi tạo ra một bộ nhớ riêng.
related: higher-order-function, let, arrow-function, function
---

## Là gì

Khi một hàm được tạo ra **bên trong** một hàm khác, nó **nhìn thấy** các biến và tham số của hàm bao ngoài. Điều đặc biệt: nó **vẫn nhớ** các biến đó ngay cả khi hàm bao ngoài đã chạy xong và trả về. Hiện tượng "hàm mang theo các biến xung quanh nơi nó sinh ra" gọi là **closure** (bao đóng).

Hai điều cần nắm:
1. **Mỗi lần gọi** hàm bao ngoài tạo ra một **bộ biến mới** cho closure. Hai closure khác nhau không dùng chung biến.
2. Closure có thể **giữ trạng thái**: một bộ đếm, danh sách những gì đã thấy, thời điểm bắt đầu…

Bạn đã dùng closure mà không biết: `rows.filter((r) => r.plant === plant)`, hàm mũi tên "nhớ" biến `plant` bên ngoài.

## Cú pháp

```ts
function bênNgoài(cấuHình: string) {
  let trạngThái = 0;          // biến của hàm ngoài
  return () => {              // hàm trong: closure
    trạngThái++;              // đọc/sửa được biến bên ngoài
    return `${cấuHình}: ${trạngThái}`;
  };
}
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Bộ đếm: mỗi bộ đếm có biến `n` riêng:

```ts try
function counter(): () => number {
  let n = 0;
  return () => {
    n++;
    return n;
  };
}

const a = counter();
console.log(a(), a(), a());   // 1 2 3
const b = counter();
console.log(b());             // 1: không dính gì tới a
console.log(a());             // 4
```

Bộ sinh mã đơn: nhớ tiền tố và số thứ tự:

```ts try
function makeIdGenerator(prefix: string) {
  let next = 1;
  return (kind: 'SO' | 'PO') => `${prefix}${next++}${kind}TST`;
}

const nextId = makeIdGenerator('K3M9Q2AB');
console.log(nextId('SO'));   // K3M9Q2AB1SOTST
console.log(nextId('PO'));   // K3M9Q2AB2POTST
console.log(nextId('SO'));   // K3M9Q2AB3SOTST
```

Ghi nhớ những gì đã gặp, chỉ báo lần đầu:

```ts try
function warnOnce() {
  const seen = new Set<string>();
  return (message: string) => {
    if (seen.has(message)) return;
    seen.add(message);
    console.log('WARN', message);
  };
}

const warn = warnOnce();
warn('slow response');
warn('slow response');   // không in lần nữa
warn('missing plant');
```

## Lỗi hay gặp

- **Nghĩ rằng closure chụp lại "giá trị lúc tạo"**: closure giữ **chính biến**, không phải bản sao. Nếu biến đổi sau đó, closure thấy giá trị **mới**.

```ts try
let status = 'Open';
const read = () => status;
status = 'Closed';
console.log(read());   // Closed
```

- **Dùng chung một bộ đếm khi muốn tách riêng**: gọi `counter()` **một lần** cho mỗi bộ đếm cần có; đừng dùng một biến toàn cục.
- **Dùng `var` trong vòng lặp** với closure: mọi hàm nhìn thấy cùng một biến. Dùng `let`/`const`: mỗi vòng có biến riêng.
- **Giữ trạng thái ẩn quá nhiều**: closure tiện nhưng trạng thái bên trong khó nhìn thấy khi debug. Đặt tên rõ ràng và giữ nó nhỏ.
