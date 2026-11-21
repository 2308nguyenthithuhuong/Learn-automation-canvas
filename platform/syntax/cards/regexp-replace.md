---
id: regexp-replace
title: .replace(/\s+/g, ' ') — thay thế theo mẫu regex
cat: A
summary: text.replace(regex, mới) thay phần chữ khớp mẫu; có cờ g thì thay tất cả; trong chuỗi thay thế, $1 là nhóm 1.
related: string-methods, regexp, regexp-patterns, regexp-exec
---

## Là gì

`text.replace('a', 'b')` với chuỗi chỉ thay **một lần** và chỉ thay **đúng chữ** đó. Khi muốn thay theo **mẫu** ("mọi cụm khoảng trắng", "mọi chữ số", "mọi thứ trong ngoặc"), truyền một [regex](#/syntax/regexp) vào `replace`.

- Có cờ **`g`** (global): thay **mọi** chỗ khớp. Không có `g`: chỉ chỗ đầu tiên.
- Trong chuỗi thay thế, **`$1`**, **`$2`** là nội dung của nhóm bắt `( )` thứ 1, 2. `$&` là toàn bộ phần khớp.
- Thay vì chuỗi, có thể truyền một **hàm** nhận phần khớp và trả về chuỗi thay thế.

Công thức kinh điển của tester: **chuẩn hóa khoảng trắng** chữ đọc từ màn hình:

```ts
text.trim().replace(/\s+/g, ' ')    // bỏ đầu/cuối, gom mọi cụm khoảng trắng thành 1 dấu cách
```

## Cú pháp

```ts
text.replace(/mẫu/, 'mới')         // chỉ lần đầu
text.replace(/mẫu/g, 'mới')        // tất cả
text.replace(/(a)(b)/g, '$2$1')    // dùng nhóm
text.replace(/mẫu/g, (khớp) => ...)   // dùng hàm
text.replaceAll(/mẫu/g, 'mới')     // replaceAll với regex bắt buộc có g
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const raw = '  Order\n   SO-1   is   late ';
console.log(JSON.stringify(raw.replace(/\s+/g, ' ')));          // " Order SO-1 is late "
console.log(JSON.stringify(raw.trim().replace(/\s+/g, ' ')));   // "Order SO-1 is late"
console.log(JSON.stringify(raw.replace(/\s+/, ' ')));           // không có g: chỉ cụm đầu
```

Xóa ký tự không mong muốn:

```ts try
console.log('1.234,50 EUR'.replace(/[^\d,]/g, ''));   // 1234,50  (giữ số và dấu phẩy)
console.log('SO-10001 (urgent)'.replace(/\s*\(.*\)$/, ''));   // SO-10001
console.log('Qty: 12 pcs'.replace(/\D/g, ''));        // 12
```

Dùng nhóm `$1`, `$2`: đổi định dạng ngày:

```ts try
const iso = '2026-03-15';
const european = iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3.$2.$1');
console.log(european);   // 15.03.2026
```

Thay bằng hàm: che (mask) các mã đơn trong log:

```ts try
const log = 'Created SO-10001 and SO-20002';
const masked = log.replace(/SO-(\d+)/g, (_match, digits: string) => `SO-${'*'.repeat(digits.length)}`);
console.log(masked);   // Created SO-***** and SO-*****
```

## Lỗi hay gặp

- **Quên cờ `g`**: chỉ chỗ đầu tiên được thay.
- **Không gán kết quả**: `text.replace(...)` trả về chuỗi **mới**, `text` không đổi.
- **Đặt regex trong nháy**: `text.replace('\\s+', ' ')` tìm đúng chuỗi ký tự `\s+`, không phải mẫu. Bỏ nháy: `/\s+/g`.
- **Thay khoảng trắng bằng chuỗi rỗng** khi chỉ muốn gom: `.replace(/\s+/g, '')` biến `'In Transit'` thành `'InTransit'`.
- **Dấu `$` trong chuỗi thay thế** có nghĩa đặc biệt: muốn dấu `$` thật, viết `$$`.
