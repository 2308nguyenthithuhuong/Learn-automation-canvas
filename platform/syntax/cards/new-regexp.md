---
id: new-regexp
title: new RegExp(text) — tạo regex từ một chuỗi
cat: A
summary: Dựng một regex lúc chạy từ chuỗi (ví dụ từ một biến), nhớ thoát các ký tự đặc biệt và gấp đôi dấu \.
related: regexp, regexp-patterns, template-literal
---

## Là gì

Regex literal `/SO-\d+/` được viết cố định trong code. Nhưng đôi khi mẫu phụ thuộc vào **dữ liệu lúc chạy**: "dòng nào chứa đúng mã đơn **vừa tạo**", "chữ khớp toàn bộ với tên do người dùng nhập". Khi đó bạn tạo regex từ một **chuỗi** bằng **`new RegExp(chuỗi, cờ)`**.

Hai điều cần cẩn thận:

1. **Dấu `\` phải gấp đôi** trong chuỗi: trong chuỗi `'\d'`, JavaScript nuốt mất `\` trước khi RegExp kịp thấy. Phải viết `'\\d'`.
2. **Dữ liệu chứa ký tự đặc biệt** (`.`, `(`, `+`, `?`…) sẽ bị hiểu là ký hiệu regex. Một mã như `'A.1'` sẽ khớp cả `'AX1'`. Phải **thoát** (escape) chúng trước.

## Cú pháp

```ts
new RegExp('mẫu')              // giống /mẫu/
new RegExp('mẫu', 'i')         // giống /mẫu/i
new RegExp(`^${biến}$`)        // ghép từ biến

// hàm thoát ký tự đặc biệt (viết một lần, dùng mãi)
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';
const re = new RegExp(`^${orderId}$`);

console.log(re);                          // /^SO-10001$/
console.log(re.test('SO-10001'));         // true
console.log(re.test('SO-100012'));        // false
```

Dấu `\` phải gấp đôi:

```ts try
const wrong = new RegExp('SO-\d+');    // chuỗi '\d' đã thành 'd'
const right = new RegExp('SO-\\d+');
console.log(wrong.source, wrong.test('SO-12'));   // SO-d+ false
console.log(right.source, right.test('SO-12'));   // SO-\d+ true
```

Thoát dữ liệu trước khi đưa vào regex:

```ts try
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const label = 'Qty (pcs)';
const unsafe = new RegExp(`^${label}$`);
const safe = new RegExp(`^${escapeRegExp(label)}$`);

console.log(unsafe.test('Qty (pcs)'));   // false: ( ) bị hiểu là nhóm
console.log(safe.test('Qty (pcs)'));     // true
console.log(safe.source);
```

Tạo regex "khớp một trong các mã" từ một mảng:

```ts try
const codes = ['LATE', 'PEND-CONF'];
const anyCode = new RegExp(`\\b(${codes.join('|')})\\b`);
console.log(anyCode.source);
console.log(anyCode.test('Alert: PEND-CONF raised'));   // true
console.log(anyCode.test('Alert: NO-STOCK raised'));    // false
```

## Lỗi hay gặp

- **Viết `\d` thay vì `\\d`** trong chuỗi: mẫu mất dấu `\`.
- **Ghép dữ liệu thô vào regex**: ký tự đặc biệt trong dữ liệu làm regex sai hoặc báo lỗi `Invalid regular expression`. Thoát bằng `escapeRegExp`.
- **Viết dấu `/` quanh chuỗi**: `new RegExp('/SO-\\d+/')` tìm cả dấu `/` thật. Không cần `/` khi dùng `new RegExp`; cờ truyền ở tham số thứ hai.
- **Dùng `new RegExp` khi mẫu cố định**: viết `/.../` cho dễ đọc; chỉ dùng `new RegExp` khi mẫu thực sự phụ thuộc dữ liệu.
