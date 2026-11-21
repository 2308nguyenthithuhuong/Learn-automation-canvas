---
id: string-methods
title: .trim() / .replace(...) và các thao tác chuỗi hay dùng
cat: A
summary: Làm sạch và biến đổi chữ đọc từ màn hình: trim bỏ khoảng trắng hai đầu, replace thay thế, toLowerCase, startsWith, slice…
related: regexp-replace, split-join, template-literal, string-number-boolean, regexp
---

## Là gì

Chữ đọc từ giao diện hầu như không bao giờ "sạch": có dấu cách thừa ở hai đầu, xuống dòng giữa chừng, nhiều dấu cách liền nhau, chữ hoa/thường lẫn lộn. Nếu so sánh trực tiếp với giá trị mong đợi, test fail vì một dấu cách vô hình. Các **phương thức chuỗi** (string methods) giúp chuẩn hóa chữ trước khi so sánh.

Chuỗi trong JavaScript **không bao giờ bị sửa tại chỗ**: mọi phương thức đều trả về một chuỗi **mới**. Phải gán kết quả vào biến (hoặc dùng ngay).

| Phương thức | Làm gì | Ví dụ → kết quả |
|---|---|---|
| `.trim()` | bỏ khoảng trắng (dấu cách, tab, xuống dòng) **ở hai đầu** | `'  Open \n'` → `'Open'` |
| `.replace(a, b)` | thay **lần xuất hiện đầu tiên** của a bằng b | `'a-b-c'.replace('-', '/')` → `'a/b-c'` |
| `.replaceAll(a, b)` | thay **mọi** lần xuất hiện | `'a-b-c'.replaceAll('-', '/')` → `'a/b/c'` |
| `.replace(/\s+/g, ' ')` | gom mọi cụm khoảng trắng thành **một** dấu cách | `'In   Transit'` → `'In Transit'` |
| `.toLowerCase()` / `.toUpperCase()` | đổi chữ thường / hoa | `'Open'` → `'open'` |
| `.startsWith(x)` / `.endsWith(x)` | bắt đầu / kết thúc bằng x? | `'SO-1'.startsWith('SO')` → `true` |
| `.includes(x)` | có chứa x? | `'SO-10001'.includes('100')` → `true` |
| `.slice(a, b)` | lấy đoạn từ vị trí a đến **trước** b | `'SO-10001'.slice(3)` → `'10001'` |
| `.padStart(n, c)` | thêm ký tự c phía trước cho đủ n ký tự | `'7'.padStart(3, '0')` → `'007'` |
| `.split(x)` | cắt thành mảng, xem [split / join](#/syntax/split-join) | |

## Cú pháp

```ts
const sạch = chuỗi.trim();
const mới = chuỗi.replace('cũ', 'mới');
const mới2 = chuỗi.replace(/regex/g, 'mới');   // regex có cờ g: thay tất cả
chuỗi.trim().toLowerCase();                     // nối nhiều phương thức liền nhau
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Chuẩn hóa chữ đọc từ màn hình, công thức dùng nhiều nhất:

```ts try
const raw = '\n   In    Transit  \n';
const normalized = raw.trim().replace(/\s+/g, ' ');

console.log(JSON.stringify(raw));          // thấy rõ các khoảng trắng
console.log(JSON.stringify(normalized));   // "In Transit"
console.log(normalized === 'In Transit');  // true
```

`replace` với chuỗi chỉ thay **lần đầu**:

```ts try
const date = '2026-01-15';
console.log(date.replace('-', '/'));      // 2026/01-15  ← chỉ lần đầu
console.log(date.replaceAll('-', '/'));   // 2026/01/15
console.log(date.replace(/-/g, '/'));     // 2026/01/15  (regex với cờ g)
```

So sánh không phân biệt hoa/thường, kiểm tra tiền tố, cắt chuỗi:

```ts try
const status = 'CONFIRMED';
console.log(status.toLowerCase() === 'confirmed');   // true

const id = 'SO-10001';
console.log(id.startsWith('SO-'));    // true
console.log(id.slice(3));             // 10001
console.log(id.slice(0, 2));          // SO
console.log(String(7).padStart(3, '0'));   // 007
```

Chuỗi không bị sửa tại chỗ:

```ts try
let text = '  Open  ';
text.trim();                 // kết quả bị bỏ đi!
console.log(`[${text}]`);    // [  Open  ]
text = text.trim();          // phải gán lại
console.log(`[${text}]`);    // [Open]
```

## Lỗi hay gặp

- **Gọi phương thức mà không dùng kết quả**: `text.trim();` không đổi `text`. Viết `text = text.trim()` hoặc `const clean = text.trim()`.
- **Mong `replace('a', 'b')` thay tất cả**: chỉ thay lần đầu. Dùng `replaceAll` hoặc regex có cờ `g`.
- **Mong `trim` bỏ khoảng trắng ở giữa**: không. Dùng `.replace(/\s+/g, ' ')`.
- **Gọi trên `undefined`/`null`**: `cell.trim()` khi `cell` là `null` → lỗi. Dùng `(cell ?? '').trim()`.
- **Khoảng trắng đặc biệt**: chữ từ trang web có thể chứa dấu cách không ngắt (non-breaking space, mã U+00A0). `\s` trong regex có bắt nó, nhưng `' '` (dấu cách thường) thì không, nên `replace(/\s+/g, ' ')` an toàn hơn `replaceAll(' ', '')`.
