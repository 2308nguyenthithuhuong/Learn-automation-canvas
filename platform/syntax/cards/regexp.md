---
id: regexp
title: /regex/ — biểu thức chính quy: mẫu để tìm và kiểm tra chữ
cat: A
summary: Regex là một "mẫu chữ" viết giữa hai dấu /; regex.test(text) cho biết chữ có khớp mẫu không.
related: regexp-patterns, regexp-exec, regexp-replace, new-regexp, string-methods
---

## Là gì

Nhiều khi bạn không kiểm tra một chữ **cụ thể**, mà một **dạng** chữ: "mã đơn có dạng `SO-` rồi 5 chữ số", "thông báo có chứa *một con số* đơn hàng", "ngày có dạng `YYYY-MM-DD`". **Biểu thức chính quy** (regular expression, gọi tắt là **regex**) là một ngôn ngữ nhỏ để mô tả các **mẫu chữ** như vậy.

Regex được viết giữa hai dấu gạch chéo: `/SO-\d+/`. Sau dấu `/` cuối có thể có **cờ** (flag): `i` (không phân biệt hoa/thường), `g` (tìm tất cả).

Các việc chính:

| Việc | Cách viết | Kết quả |
|---|---|---|
| Có khớp không? | `regex.test(text)` | `true` / `false` |
| Lấy phần khớp (và các nhóm) | `regex.exec(text)` hoặc `text.match(regex)` | mảng hoặc `null`, xem [exec](#/syntax/regexp-exec) |
| Thay thế | `text.replace(regex, mới)` | chuỗi mới, xem [replace](#/syntax/regexp-replace) |
| Cắt chuỗi | `text.split(regex)` | mảng |

Trong Playwright, regex cũng được dùng để khớp chữ trên màn hình: `toHaveText(/Order \d+ created/)`.

## Cú pháp

```ts
const re = /mẫu/;          // regex literal
const re2 = /mẫu/i;        // cờ i: không phân biệt hoa/thường
const re3 = /mẫu/g;        // cờ g: toàn cục (tìm/thay tất cả)
re.test(chuỗi)             // true / false
```

Bảng ký hiệu đầu tiên cần biết (chi tiết ở [mẫu regex](#/syntax/regexp-patterns)):

| Ký hiệu | Khớp với |
|---|---|
| `\d` | một chữ số 0–9 |
| `\s` | một khoảng trắng (dấu cách, tab, xuống dòng) |
| `.` | **bất kỳ** ký tự nào (trừ xuống dòng) |
| `+` | lặp lại phần trước **1 lần trở lên** |
| `*` | lặp lại phần trước **0 lần trở lên** |
| `^` / `$` | **đầu** / **cuối** chuỗi |

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = /SO-\d+/;

console.log(orderId.test('SO-10001'));               // true
console.log(orderId.test('Order SO-7 created'));     // true: có ở giữa cũng khớp
console.log(orderId.test('PO-10001'));               // false
console.log(orderId.test('SO-'));                    // false: \d+ cần ít nhất 1 số
```

Cờ `i` và neo `^...$` (khớp **toàn bộ** chuỗi):

```ts try
console.log(/confirmed/.test('Order CONFIRMED'));    // false
console.log(/confirmed/i.test('Order CONFIRMED'));   // true

const exact = /^SO-\d{5}$/;                          // đúng SO- và 5 chữ số, không hơn
console.log(exact.test('SO-10001'));                 // true
console.log(exact.test('SO-100011'));                // false
console.log(exact.test('x SO-10001'));               // false
```

Kiểm tra một danh sách theo mẫu:

```ts try
const ids = ['SO-10001', 'SO-1A', 'SO-20002', 'so-30003'];
const valid = /^SO-\d+$/;
console.log(ids.filter((id) => !valid.test(id)));    // [ 'SO-1A', 'so-30003' ]
```

## Lỗi hay gặp

- **Đặt regex trong nháy**: `'SO-\d+'` là một **chuỗi**, không phải regex. Regex literal không có nháy: `/SO-\d+/`.
- **Quên neo `^...$`**: `/\d+/.test('abc123')` là `true` vì chỉ cần *có* số ở đâu đó. Muốn khớp toàn bộ: `/^\d+$/`.
- **Quên thoát ký tự đặc biệt**: `.` nghĩa là "bất kỳ ký tự", nên `/1.5/` khớp cả `'105'`. Muốn dấu chấm thật: `/1\.5/`. Các ký tự đặc biệt cần `\`: `. * + ? ^ $ ( ) [ ] { } | \ /`.
- **Dùng cờ `g` với `.test()` nhiều lần**: regex có `g` "nhớ" vị trí lần trước, làm kết quả lần sau sai. Với `test`, đừng dùng `g`.

```ts try
const re = /LATE/g;
console.log(re.test('LATE'), re.test('LATE'));   // true false ← bẫy của cờ g
```

- **Viết regex quá phức tạp**: một regex khó đọc là một bug đang chờ. Tách nhỏ hoặc ghi chú bên cạnh.
